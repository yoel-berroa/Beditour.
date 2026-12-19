-- Beditours 2.0. Only aggregate data. Keep the existing Cron job and commercial schema intact.
alter table bt_growth.observations drop constraint observations_kind_check;
alter table bt_growth.observations add constraint observations_kind_check check(kind in
 ('organic','question','directory','collaboration','mention','review','competitor_review','ai_citation','ai_competitor',
  'official','sponsored','offer','unclassified'));
create table bt_growth.readings(
 source text not null check(source in ('cloudflare','sitemap','google')),
 day date not null default ((now() at time zone 'America/Santo_Domingo')::date),
 observed timestamptz not null default clock_timestamp(),
 period_end date, -- GSC: last closed day of a 28-day range. Cloudflare: rolling 24 h taken at observed.
 requests_k numeric(10,3), mb numeric(12,3), visits int, cache_pct numeric(6,3), errors_pct numeric(6,3),
 discovered int, indexed int, impressions bigint, clicks bigint, position_avg numeric(9,3),
 primary key(source,day),
 check(requests_k>=0 and mb>=0 and visits>=0 and cache_pct between 0 and 100 and errors_pct between 0 and 100
   and discovered>=0 and indexed>=0 and impressions>=0 and clicks>=0 and clicks<=impressions and position_avg>=1),
 check(case source
 when 'cloudflare' then num_nonnulls(requests_k,mb,visits,cache_pct,errors_pct)>0 and num_nonnulls(discovered,indexed,impressions,clicks,position_avg,period_end)=0
 when 'sitemap' then discovered is not null and num_nonnulls(requests_k,mb,visits,cache_pct,errors_pct,indexed,impressions,clicks,position_avg,period_end)=0
 when 'google' then num_nonnulls(requests_k,mb,visits,cache_pct,errors_pct,discovered)=0 and (indexed is not null or impressions is not null)
 and ((impressions is null and clicks is null and position_avg is null) or (period_end is not null and period_end<=day and clicks is not null and impressions is not null))
 else false end)
);
alter table bt_growth.readings enable row level security;
revoke all on bt_growth.readings from public,anon,authenticated,service_role;
grant select on bt_growth.readings to service_role;

-- First observed search referrer. Exclude paid identifiers in the client. Never infer a sale from a click.
create function bt_growth.insights() returns jsonb language sql stable security invoker set search_path='' as $$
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
revoke all on function bt_growth.insights from public,anon,authenticated,service_role;

-- Compute changes only for two full and equally long 7-day windows of consented sessions.
create function bt_growth.comparisons() returns jsonb language sql stable security invoker set search_path='' as $$
with periods as (
 select p.page, count(*) filter(where s.first_seen>=now()-interval '7 days') current_n,
 count(*) filter(where s.first_seen<now()-interval '7 days') previous_n,
 count(*) filter(where p.stage>=4 and s.first_seen>=now()-interval '7 days') current_forms,
 count(*) filter(where p.stage>=4 and s.first_seen<now()-interval '7 days') previous_forms
 from bt_growth.sessions s join bt_growth.pages p using(sid) where s.first_seen>=now()-interval '14 days' group by p.page)
select coalesce(jsonb_agg(t order by current_n desc),'[]'::jsonb) from periods t
where exists(select 1 from bt_growth.config where started<=now()-interval '14 days')
$$;
revoke all on function bt_growth.comparisons from public,anon,authenticated;
grant execute on function bt_growth.comparisons to service_role;


-- Serialize small changes to guides. A timed-out reservation still consumes the weekly slot.
create function bt_growth.reserve_edit(p_page text,p_base text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare candidate jsonb;
begin
 if not pg_try_advisory_xact_lock(19021241) or p_base is null or p_base !~ '^[0-9a-f]{40}$'
 or p_page is null or p_page !~ '^/guia-[a-z0-9-]+$'
 or not exists(select from bt_growth.config where enabled)
 or pg_database_size(current_database())>=350000000
 or exists(select from bt_growth.log where at>now()-interval '7 days' and
 (action='Reserva editorial' or (engine in ('SEO','AEO','GEO','LSEO','Editorial') and after_state ? 'commit'))) then return false; end if;
 select result->'editorial' into candidate from bt_growth.runs where state='ok' and finished>now()-interval '75 minutes'
 and slot=(select max(slot) from bt_growth.runs);
 if (candidate->>'page'=p_page and candidate->>'quality'='review' and length(candidate->>'draft')>=150
 and candidate->>'source' like 'https://es.godominicanrepublic.com/%' and
 not exists(select from bt_growth.log where action='Reserva editorial' and after_state->>'topic'=candidate->>'topic')) is not true
 then return false; end if;
 insert into bt_growth.log(engine,action,before_state,after_state,outcome,next_step) values
 ('Editorial','Reserva editorial',jsonb_build_object('base',p_base),candidate,'Revisión registrada','Confirmar despliegue o revertir el cambio propio');
 return true;
end $$;
revoke all on function bt_growth.reserve_edit from public,anon,authenticated,service_role;



-- Updated functions; keep original grants.

create or replace function public.beditour_growth_claim(p_ticket uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare r bt_growth.runs%rowtype; prev jsonb; last_day date; day_rd date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 update bt_growth.runs set state='running' where ticket=p_ticket and state='queued' and started>now()-interval '3 minutes'
  and exists(select from bt_growth.config where enabled) returning * into r;
 if not found then return null; end if;
 select result,(finished at time zone 'America/Santo_Domingo')::date into prev,last_day from bt_growth.runs
  where result is not null and state in ('ok','partial') order by slot desc limit 1;
 return jsonb_build_object('slot',r.slot,'date',day_rd,'attempt',r.attempt,
 'daily',last_day is distinct from day_rd,'weekly',date_trunc('week',last_day::timestamp) is distinct from date_trunc('week',day_rd::timestamp),
 'monthly',date_trunc('month',last_day::timestamp) is distinct from date_trunc('month',day_rd::timestamp),
 'previous',prev,'metrics',bt_growth.metrics(),'comparisons',bt_growth.comparisons(),
 'storageBytes',pg_database_size(current_database()),
 'lastEdit',(select max(at) from bt_growth.log where action='Reserva editorial' or
   (after_state ? 'commit' and engine in ('SEO','AEO','GEO','LSEO','Editorial'))),
 'watch',(select jsonb_agg(code order by last_seen) from (select code,last_seen from bt_growth.tasks
   where state='open' and code like 'tech:%' order by last_seen limit 24) w),
 'experiment',(select experiment from bt_growth.config),'stop',(select stopped from bt_growth.config),
 'inputs',(select jsonb_agg(t) from (select * from bt_growth.observations where observed>=day_rd-90 order by observed desc,kind,url limit 50) t),
 'memory',(select jsonb_agg(t) from (select code,state,priority,first_seen,last_seen from bt_growth.tasks order by last_seen desc limit 80) t));
end $$;

create or replace function public.beditour_growth_finish(p_ticket uuid,p_result jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
declare r bt_growth.runs%rowtype; e jsonb; previous bt_growth.tasks%rowtype; outcome text:=p_result->>'state';
begin
 if outcome is null or jsonb_typeof(p_result) is distinct from 'object'
 or coalesce((p_result->>'calls')::int,0) not between 0 and 65 or outcome not in ('ok','partial','error') or octet_length(p_result::text)>115000 or jsonb_array_length(p_result->'tasks')>45 then raise exception 'invalid cycle'; end if;
 if not exists(select 1 from bt_growth.config where enabled for share) then return false; end if;
 update bt_growth.runs set state=outcome,finished=clock_timestamp(),ticket=null,
  result=case when outcome<>'error' then p_result-'tasks'-'changes' end,error=left(p_result->>'error',250),
  calls=calls+coalesce((p_result->>'calls')::int,0)
  where ticket=p_ticket and state='running' and started>now()-interval '4 minutes' returning * into r;
 if not found then return false; end if;
 if outcome='error' then
  insert into bt_growth.log(engine,action,error,outcome,next_step) values('Central','Ciclo incompleto',r.error,'Error','Reintento progresivo, máximo tres por hora');
  return true;
 end if;
 for e in select value from jsonb_array_elements(p_result->'tasks') loop
  select * into previous from bt_growth.tasks where code=e->>'code';
  insert into bt_growth.tasks(code,engine,label,priority,details) values(e->>'code',e->>'engine',e->>'label',(e->>'score')::numeric,e)
    on conflict(code) do update set last_seen=now(),label=excluded.label,priority=excluded.priority,details=excluded.details,
       state=case when bt_growth.tasks.state='resolved' and (excluded.code like 'tech:%' or bt_growth.tasks.closed<now()-interval '30 days') then 'open' else bt_growth.tasks.state end;
  if previous.code is null or abs(previous.priority-(e->>'score')::numeric)>=10 then
    insert into bt_growth.log(engine,action,before_state,after_state,hypothesis,outcome,confidence,next_step)
    values(e->>'engine',e->>'code',jsonb_build_object('priority',previous.priority),jsonb_build_object('priority',e->'score'),
     e->>'why','Priorizada',e->>'confidence',e->>'label');
  end if;
 end loop;
 if not coalesce((p_result->>'incomplete')::boolean,true) then
   with closed as (update bt_growth.tasks set state='resolved',closed=now() where state='open' and code like 'tech:%' and last_seen<now()
      and coalesce(p_result->'verified','[]'::jsonb) ? split_part(substr(code,6),' · ',1)
      and not exists(select from jsonb_array_elements_text(p_result->'issues') i where 'tech:'||i=code)
      returning *)
   insert into bt_growth.log(engine,action,before_state,after_state,outcome,next_step)
    select engine,code,'"open"','"resolved"','La última auditoría dejó de reproducir el error','Vigilar el siguiente ciclo' from closed;
 end if;
 if p_result->>'state'='ok' and p_result->>'release'='2.1' then
  with cleared as (
   update bt_growth.tasks set state='resolved',closed=now() where state='open' and last_seen<now() and
    ((code='gsc' and p_result#>>'{gsc,checked}' is not null and p_result->>'gscError'='false')
      or (code='ab' and (p_result->>'experiment') in ('start','running','stop','done'))
      or (code='images' and p_result->>'unsized'='0')
      or (code='editorial:samana' and p_result#>>'{editorial,quality}'='covered')) returning *)
   insert into bt_growth.log(engine,action,before_state,after_state,outcome)
   select engine,code,'"open"','"resolved"','Condición comprobada en producción' from cleared;
 end if;
 for e in select value from jsonb_array_elements(p_result->'changes') loop
  insert into bt_growth.log(engine,action,before_state,after_state,hypothesis,outcome,confidence,next_step,impact)
    values(e->>'engine',e->>'action',e->'before',e->'after',e->>'hypothesis',e->>'outcome',e->>'confidence',e->>'next',(e->>'impact')::numeric);
 end loop;
 if p_result->>'experiment'='start' then update bt_growth.config set experiment=now() where experiment is null; end if;
 if p_result->>'experiment'='stop' then update bt_growth.config set stopped=now() where experiment is not null and stopped is null; end if;
 return true;
end $$;

create or replace function bt_growth.dashboard(cmd jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare item bt_growth.tasks%rowtype; verb text:=cmd->>'action';
begin
 if beditour_private.is_admin() is not true then raise insufficient_privilege; end if;
 if verb in ('resolved','open','deferred') then
   select * into strict item from bt_growth.tasks where code=cmd->>'code' for update;
   update bt_growth.tasks set state=verb,closed=case when verb='open' then null else now() end where code=item.code;
   insert into bt_growth.log(engine,action,before_state,after_state,outcome,next_step)
    values(item.engine,item.code,to_jsonb(item.state),to_jsonb(verb),'Decisión del administrador','Revisar métricas');
 elsif verb in ('pause','resume') then
   update bt_growth.config set enabled=(verb='resume');
   insert into bt_growth.log(engine,action,outcome) values('Central',verb,'Decisión del administrador');
  if verb='pause' then
    update bt_growth.runs set ticket=null,state='error',error='Pausa administrativa',finished=now() where state in ('queued','running');
   end if;
 elsif verb='stop_ab' then
   update bt_growth.config set stopped=now() where experiment is not null and stopped is null;
   if found then insert into bt_growth.log(engine,action,outcome) values('CRO','Detener prueba','Retorno al enlace original en la próxima carga'); end if;
 elsif verb is distinct from 'read' then raise exception 'invalid command'; end if;
 return jsonb_build_object(
 'insights',bt_growth.insights(),
 'scheduler',(select jsonb_build_object('active',active,'schedule',schedule) from cron.job where jobname='beditours-growth'),
 'config',(select to_jsonb(t) from bt_growth.config t),
 'latest',(select result from bt_growth.runs where state in ('ok','partial') order by slot desc limit 1),
 'runs',(select jsonb_agg(t) from (select slot,started,finished,state,attempt,calls,error from bt_growth.runs order by slot desc limit 24)t),
 'tasks',(select jsonb_agg(t) from (select code,engine,label,priority,state,details->>'why' why,details->>'confidence' confidence,first_seen,last_seen from bt_growth.tasks order by (state='open') desc,priority desc,last_seen desc limit 70)t),
 'counts',(select jsonb_object_agg(state,n) from (select state,count(*) n from bt_growth.tasks group by state)t),
 'history',(select jsonb_agg(t) from (select * from bt_growth.log order by id desc limit 40)t),
 'evidence',(select jsonb_agg(t) from (select * from bt_growth.observations order by observed desc,kind limit 40)t),
 'metrics',bt_growth.metrics(),
 'usage',jsonb_build_object('bytes',pg_database_size(current_database()),
 'signals',coalesce((select signals from bt_growth.usage where day=(now() at time zone 'America/Santo_Domingo')::date),0),
 'hourly',(select count(*) from bt_growth.runs where slot>=now()-interval '30 days'),
 'dispatch',(select coalesce(sum(attempt),0) from bt_growth.runs where slot>=now()-interval '30 days'),
 'fetches',(select coalesce(sum(calls),0) from bt_growth.runs where slot>=now()-interval '30 days')));
end $$;

notify pgrst,'reload schema';
