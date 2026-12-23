-- Reservas empezadas y no enviadas por excursión: lee las sumas anónimas existentes, sin datos nuevos.
create function public.bt_notify_funnel(p_days integer default 7,p_back integer default 0) returns jsonb
 language sql stable security definer set search_path to '' as $f$
 with b as (select (now() at time zone 'America/Santo_Domingo')::date-greatest(p_back,0) fin),
 h as materialized (select x.*,greatest(x.starts-x.submits,0) lost from bt_growth.hits x,b where x.day between b.fin-least(greatest(p_days,1),365)+1 and b.fin and x.starts+x.submits+x.contacts>0)
 select jsonb_build_object('from',(select fin-least(greatest(p_days,1),365)+1 from b),'to',(select fin from b),
  'total',(select jsonb_build_object('starts',coalesce(sum(starts),0),'submits',coalesce(sum(submits),0),'left',coalesce(sum(lost),0),'contacts',coalesce(sum(contacts),0)) from h),
  'tours',(select coalesce(jsonb_agg(r order by r."left" desc,r.starts desc,r.page),'[]') from (select page,sum(starts) starts,sum(submits) submits,sum(lost) "left",sum(contacts) contacts from h group by page having sum(starts)+sum(submits)>0) r),
  'cases',(select coalesce(jsonb_agg(r order by r.day desc,r."left" desc,r.page),'[]') from (select day,page,channel,lang,mobile,lost "left",contacts from h where lost>0 order by day desc,lost desc limit 20) r))
$f$;
revoke all on function public.bt_notify_funnel(integer,integer) from public,anon,authenticated;
grant execute on function public.bt_notify_funnel(integer,integer) to service_role;

-- Informe diario a las 8:00 (RD) con el Cron existente; si falla, hasta tres intentos espaciados.
do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''funnel''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 if extract(hour from now() at time zone 'America/Santo_Domingo') between 8 and 20
  and not exists(select from bt_notify.calls where kind='funnel' and (made at time zone 'America/Santo_Domingo')::date=(now() at time zone 'America/Santo_Domingo')::date and (result->>'sent'='true' or made>now()-interval '20 minutes'))
  and (select count(*) from bt_notify.calls where kind='funnel' and (made at time zone 'America/Santo_Domingo')::date=(now() at time zone 'America/Santo_Domingo')::date)<3 then perform bt_notify.wake('funnel');end if;$x$);
end $migration$;
