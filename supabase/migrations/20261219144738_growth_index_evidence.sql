-- A snapshot covers only URLs inspected by the owner or by GSC. It is not the sitemap count.
create table bt_growth.index_history(
 day date primary key,
 origin text not null check (origin in ('console','api')),
 checked_at timestamptz not null default clock_timestamp(),
 verdicts jsonb not null check (jsonb_typeof(verdicts)='object' and octet_length(verdicts::text)<=12000)
);
alter table bt_growth.index_history enable row level security;
revoke all on bt_growth.index_history from public,anon,authenticated,service_role;

create function bt_growth.record_index(d date, src text, v jsonb) returns boolean
language plpgsql security invoker set search_path='' as $$
declare accepted int; checked int; pending text; detail text; rd date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if d is null or d not between rd-3 and rd or src is null or src not in ('console','api')
 or jsonb_typeof(v) is distinct from 'object' or v='{}' or octet_length(v::text)>12000 then raise exception 'Invalid inspection'; end if;
 if not exists(select from bt_growth.config where enabled) or pg_database_size(current_database())>=400000000 then return false; end if;
 if exists(select 1 from jsonb_each_text(v) as z
 where z.value is null or z.value not in ('PASS','DISCOVERED','UNKNOWN','NEUTRAL','FAIL','PARTIAL','VERDICT_UNSPECIFIED','CRAWLED')
 or z.key not in (select p->>'page' from jsonb_array_elements((select result->'audit' from bt_growth.runs
 where state='ok' and result ? 'audit' order by slot desc limit 1)) p))
 or not exists(select from bt_growth.runs where state='ok' and result ? 'audit') then raise exception 'Unrecognized URL or verdict'; end if;
 if not pg_try_advisory_xact_lock(19021242) then return false; end if;
 if exists(select from bt_growth.index_history where day>=d) then return false; end if;
 select count(*), count(*) filter(where value='PASS'), string_agg(key, ', ' order by key) filter(where value<>'PASS')
 into checked,accepted,pending from jsonb_each_text(v);
 insert into bt_growth.index_history(day,origin,verdicts) values(d,src,v);
 delete from bt_growth.index_history where day<rd-365;
 detail:=accepted||' de '||checked||' URL inspeccionadas con indexación confirmada el '||d;
 insert into bt_growth.log(engine,action,after_state,outcome,next_step)
 values('SEO','Inspección de URL',jsonb_build_object('origin',src,'checked',checked,'indexed',accepted),detail,
 case when pending is not null then 'Revisar el diagnóstico de las pendientes. No reenviar el mapa de forma repetitiva.' else 'Mantener seguimiento' end);
 if pending is not null then
  insert into bt_growth.tasks(code,engine,label,priority,details)
  values('coverage:google','SEO','Volver a inspeccionar las páginas pendientes',76,
  jsonb_build_object('confidence','Alta','why',detail||'. Sin confirmación en '||pending))
  on conflict(code) do update set details=excluded.details,last_seen=now(),state=case when bt_growth.tasks.state='deferred' then 'deferred' else 'open' end,
   closed=case when bt_growth.tasks.state='deferred' then bt_growth.tasks.closed end;
 elsif checked=(select jsonb_array_length(result->'audit') from bt_growth.runs where state='ok' and result ? 'audit' order by slot desc limit 1) then
  update bt_growth.tasks set state='resolved',closed=now() where code='coverage:google' and state='open';
 end if;
 return true;
end $$;
revoke all on function bt_growth.record_index from public,anon,authenticated,service_role;

-- Reuse the existing AFTER trigger. One snapshot for a complete day of inspections.
create or replace function bt_growth.on_cycle() returns trigger language plpgsql security definer set search_path='' as $$
declare g jsonb:=new.result->'gsc'; d date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if new.state in ('ok','partial') and old.state='running' then
  begin
   if g->>'checked'=d::text and g->>'inspectionComplete'='true' and new.result->>'gscError'='false'
    and not exists(select from bt_growth.index_history where day=d) then
    perform bt_growth.record_index(d,'api',(select jsonb_object_agg(x->>'page',x->>'verdict') from jsonb_array_elements(g->'index') x));
   end if;
  exception when others then
   insert into bt_growth.log(engine,action,error,next_step) values('SEO','Sincronizar cobertura',sqlstate,'Revisar veredictos de Search Console');
  end;
  begin perform bt_growth.checkpoint();
  exception when others then
   insert into bt_growth.log(engine,action,error,next_step) values('Central','Copia diaria',sqlstate,'Comprobar almacenamiento y reintentar');
  end;
 end if;
 return new;
end $$;

create or replace function bt_growth.insights() returns jsonb language sql stable security invoker set search_path='' as $$
with cohort as materialized (
 select s.first_seen, s.channel in ('google','bing','search') organic, count(r.id) bookings,
  coalesce(sum(case when r.payment_status='paid' then r.total_usd else coalesce(r.paypal_received_usd,0) end),0) receipts
 from bt_growth.sessions s left join bt_growth.attribution a on a.sid=s.sid
 left join public.beditour_reservations r on r.id=a.booking and r.reservation_status in ('confirmed','completed')
 where s.first_seen>=now()-interval '30 days' group by s.sid),
 days as (
 select (first_seen at time zone 'America/Santo_Domingo')::date as day,count(*) sessions,
  count(*) filter(where organic) search_visits,sum(bookings) booked,sum(bookings) filter(where organic) search_booked,
  sum(receipts) filter(where organic) search_usd
 from cohort group by 1),
 ops as (select slot, state, calls, attempt, round(extract(epoch from (finished-started))::numeric,2) seconds
 from bt_growth.runs order by slot desc limit 48),
 demand as (select to_char(excursion_date,'YYYY-MM') travel_month,excursion,count(*) confirmed
 from public.beditour_reservations where reservation_status in ('confirmed','completed')
 and created_at >= now()-interval '180 days' group by 1,2 order by 1,2 limit 90),
 recent as (select distinct on(source) * from bt_growth.readings order by source,day desc),
 search_history as (select distinct on (result#>>'{gsc,endDate}') result#>>'{gsc,endDate}' as day,
 result#>'{gsc,totals,impressions}' impressions,result#>'{gsc,totals,clicks}' clicks
 from bt_growth.runs where slot>=now()-interval '30 days' and result#>>'{gsc,totals,impressions}' is not null
 order by result#>>'{gsc,endDate}',slot desc)
select jsonb_build_object(
 'measured_at',now(),
 'inspection',(select to_jsonb(h) from bt_growth.index_history h order by day desc limit 1),
 'coverage',(select jsonb_agg(t order by day) from (select h.day,count(*) inspected,count(*) filter(where z.value='PASS') indexed
 from bt_growth.index_history h cross join lateral jsonb_each_text(h.verdicts) z
 where day>=(now() at time zone 'America/Santo_Domingo')::date-29 group by h.day) t),
 'organic',(select jsonb_build_object('visits',count(*),'converted',count(*) filter(where bookings>0),'bookings',sum(bookings),'usd',sum(receipts)) from cohort where organic),
 'traffic',(select jsonb_agg(t order by day) from days t),
 'ops',(select jsonb_agg(t order by slot) from ops t),
 'seasons',(select jsonb_agg(t) from demand t),
 'reports',(select jsonb_object_agg(source,jsonb_strip_nulls(to_jsonb(t))) from recent t),
 'search_history',(select jsonb_agg(t order by day) from search_history t),
 'last_backup',(select max(created) from bt_growth.checkpoints),
 'last_publication',(select max(at) from bt_growth.log where after_state ? 'commit' and engine in ('SEO','AEO','GEO','LSEO','Editorial')),
 'last_alert',(select jsonb_build_object('at',at,'error',error,'step',next_step) from bt_growth.log where error is not null order by id desc limit 1)
)
$$;
