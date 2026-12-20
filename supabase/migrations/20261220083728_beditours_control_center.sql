-- BEDITOURS CONTROL CENTER 1.0: una lectura agregada, limitada y sin datos personales.
-- No crea tablas, cron, ni modifica reservas, cobros, publicaciones o autorizaciones.
create schema if not exists bt_control;
revoke all on schema bt_control from public,anon,authenticated;
create function bt_control.overview(p_days integer,p_end date) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare today date:=(now() at time zone 'America/Santo_Domingo')::date;
 finish date:=coalesce(p_end,today); begin_date date; previous_date date;
 start_ts timestamptz; end_ts timestamptz; prior_ts timestamptz;
 granularity text; v_payload jsonb;
begin
 if p_days is null or p_days not between 1 and 365 or finish>today or finish<today-730 then
   raise exception 'Periodo inválido' using errcode='22023';
 end if;
 begin_date:=finish-p_days+1; previous_date:=begin_date-p_days;
 start_ts:=begin_date::timestamp at time zone 'America/Santo_Domingo';
 prior_ts:=previous_date::timestamp at time zone 'America/Santo_Domingo';
 end_ts:=least((finish+1)::timestamp at time zone 'America/Santo_Domingo',now());
 granularity:=case when p_days<=31 then 'day' when p_days<=90 then 'week' else 'month' end;
 with
 conf as materialized (select enabled,started from bt_growth.config limit 1),
 rr as materialized (
   select r.id,r.created_at,r.excursion,r.payment_status,r.payment_method,r.paypal_checkout_method,r.total_usd,r.paypal_received_usd,r.paypal_received_at,
     nullif(lower(btrim(r.email)),'') as client_key,r.passenger_count,o.stage,o.received,
     case when r.created_at>=start_ts then 'current' else 'prior' end period
   from public.beditour_reservations r join bt_notify.orders o on o.id=r.id
   where r.created_at>=prior_ts and r.created_at<end_ts
 ),
 sales as (
   select period,count(*) reservations,count(distinct client_key) clients,
     coalesce(sum(passenger_count) filter(where stage<>'cancelled'),0) passengers,
     count(*) filter(where stage='pending') pending,count(*) filter(where stage='confirmed') confirmed,
     count(*) filter(where stage='completed') completed,count(*) filter(where stage='cancelled') cancelled,
     coalesce(sum(total_usd) filter(where stage in ('confirmed','completed')),0) booked_value,
     coalesce(sum(total_usd) filter(where stage='pending'),0) request_value,
     coalesce(sum(received),0) recorded_received,
     coalesce(sum(greatest(total_usd-received,0)) filter(where stage<>'cancelled'),0) outstanding,
     coalesce(sum(received) filter(where stage='cancelled'),0) cancelled_received,
     count(*) filter(where payment_status='paid' and stage<>'cancelled') paid_full,
     count(*) filter(where payment_status='pending' and stage<>'cancelled') payment_pending
   from rr group by period
 ),
 periods as (select x.period,coalesce(to_jsonb(s)-'period',jsonb_build_object('reservations',0,'clients',0,'passengers',0,'pending',0,'confirmed',0,'completed',0,'cancelled',0,'booked_value',0,'request_value',0,'recorded_received',0,'outstanding',0,'cancelled_received',0,'paid_full',0,'payment_pending',0)) data from (values('current'),('prior')) x(period) left join sales s using(period)),
 tours as (select excursion,count(*) reservations,count(*)filter(where stage in('confirmed','completed')) confirmed,count(*)filter(where stage='cancelled') cancelled,coalesce(sum(total_usd)filter(where stage in('confirmed','completed')),0) booked_value,coalesce(sum(received),0) received from rr where period='current' group by excursion),
 methods as (select payment_method,coalesce(paypal_checkout_method,'sin detalle') checkout,count(*) reservations,coalesce(sum(received),0) received from rr where period='current' and stage<>'cancelled' group by 1,2),
 sessions as materialized (select s.sid,s.first_seen,s.channel,s.mobile,s.landing,case when s.first_seen>=start_ts then 'current' else 'prior' end period from bt_growth.sessions s where s.first_seen>=prior_ts and s.first_seen<end_ts),
 stages as materialized (select s.sid,s.period,s.first_seen,s.channel,s.mobile,
 exists(select from bt_growth.attribution a join bt_notify.orders o on o.id=a.booking where a.sid=s.sid and o.stage in('confirmed','completed')) converted,
 coalesce(max(p.stage),0) stage,coalesce(bool_or(p.contact),false) contact
 from sessions s left join bt_growth.pages p on p.sid=s.sid group by s.sid,s.period,s.first_seen,s.channel,s.mobile),
 web as (select period,count(*) sessions,count(*) filter(where stage>=2) starts,count(*)filter(where stage>=3) submits,count(*)filter(where stage>=4) registered,count(*)filter(where stage>=2 and stage<4) abandoned,count(*)filter(where contact) contacts,count(*)filter(where converted) converted from stages group by period),
 wp as (select x.period,coalesce(to_jsonb(w)-'period',jsonb_build_object('sessions',0,'starts',0,'submits',0,'registered',0,'abandoned',0,'contacts',0,'converted',0)) data from (values('current'),('prior')) x(period) left join web w using(period)),
 pages as (select p.page,count(*) sessions,count(*)filter(where p.stage>=2) starts,count(*)filter(where p.stage>=4) registered,count(*)filter(where p.contact) contacts from sessions s join bt_growth.pages p using(sid) where s.period='current' group by p.page order by count(*) desc,p.page limit 30),
 channels as (select channel,count(*) sessions,count(*)filter(where converted) converted from stages where period='current' group by channel order by count(*) desc limit 20),
 devices as (select case when mobile then 'Móvil' when not mobile then 'Escritorio' else 'Sin clasificar' end device,count(*) sessions from stages where period='current' group by mobile),
 dates as (select distinct date_trunc(granularity,d::timestamp)::date b from generate_series(begin_date::timestamp,finish::timestamp,interval '1 day') d),
 bs as (select date_trunc(granularity,created_at at time zone 'America/Santo_Domingo')::date b,count(*) reservations,coalesce(sum(total_usd) filter(where stage in ('confirmed','completed')),0) booked_value,coalesce(sum(received),0) received from rr where period='current' group by 1),
 ws as (select date_trunc(granularity,first_seen at time zone 'America/Santo_Domingo')::date b,count(*) sessions from sessions where period='current' group by 1),
 lastgrowth as materialized (select slot,state,started,finished,calls,result from bt_growth.runs where state in ('ok','partial') order by slot desc limit 1),
 lastattempt as (select slot,state,started,finished,calls,error is not null as has_error from bt_growth.runs order by slot desc limit 1),
 index_manual as (select day,checked_at,origin,(select count(*) from jsonb_each(verdicts)) inspected,(select count(*) from jsonb_each_text(verdicts) where value='PASS') indexed,(select count(*) from jsonb_each_text(verdicts) where value<>'PASS') pending from bt_growth.index_history order by day desc limit 1),
 index_api as (select (result->'gsc'->>'checked') as day,finished checked_at,'api' origin,jsonb_array_length(result->'gsc'->'index') inspected,(select count(*) from jsonb_array_elements(result->'gsc'->'index') v where v->>'verdict'='PASS') indexed,(select count(*) from jsonb_array_elements(result->'gsc'->'index') v where v->>'verdict' is distinct from 'PASS') pending from lastgrowth where jsonb_typeof(result->'gsc'->'index')='array' and jsonb_array_length(result->'gsc'->'index')>0),
 index_latest as (select * from (select day::text,checked_at,origin,inspected,indexed,pending from index_manual union all select * from index_api) z order by checked_at desc limit 1),
 reads as (select source,day,period_end,observed,requests_k,mb,visits,indexed,impressions,clicks,position_avg from bt_growth.readings where source in('cloudflare','gsc','search_console','sitemap') order by observed desc limit 12),
 recent_social as (select distinct on(platform) platform,slot,followers,posts,reach,impressions,interactions,views from bt_social.metrics order by platform,slot desc),
 old_social as (select distinct on(platform) platform,slot,followers from bt_social.metrics where slot<start_ts and followers is not null order by platform,slot desc),
 social_platforms as (select c.platform,c.observed,c.result->>'status' status,
 coalesce(m.followers,(c.result->>'followers')::bigint) followers,m.posts,m.reach,m.impressions,m.interactions,m.views,m.slot metric_at,old.followers previous_followers,old.slot previous_at,
 (select count(*) from bt_social.drafts d where d.platform=c.platform and d.published_at>=start_ts and d.published_at<end_ts) published_period
 from bt_social.connections c left join recent_social m using(platform) left join old_social old using(platform)),
 social_config as (select mode,paused,authorized,fb,ig,tt from bt_social.config limit 1),
 cron_status as (select j.jobname,j.schedule,j.active,(select d.status from cron.job_run_details d where d.jobid=j.jobid order by d.start_time desc limit 1) last_status,(select max(d.start_time) from cron.job_run_details d where d.jobid=j.jobid) last_start,(select count(*) from cron.job_run_details d where d.jobid=j.jobid and d.start_time>=start_ts and d.start_time<end_ts and d.status='failed') failed from cron.job j where j.jobname in ('beditours-growth','beditours-social','bt-notify-recovery')),
 notif as (select channel,count(*) jobs,count(*)filter(where accepted is not null) accepted,count(*)filter(where state in('pending','quota','sending')) pending,count(*)filter(where state in('failed','review')) failed_review,count(*)filter(where event in('delivered','opened','clicked','confirmed')) delivered from bt_notify.jobs where created>=start_ts and created<end_ts group by channel),
 infrastructure as (select (select payload->>'commit' from bt_devcore.snapshot where singleton) as commit,(select synced_at from bt_devcore.snapshot where singleton) as commit_observed,(select payload->'metrics'->'funciones_edge_activas' from bt_devcore.snapshot where singleton) edge_active)
 select jsonb_build_object(
  'measured_at',now(),'period',jsonb_build_object('from',begin_date,'to',finish,'previous_from',previous_date,'previous_to',begin_date-1,'days',p_days,'today_partial',finish=today,'granularity',granularity,'own_started',(select started from conf),'own_retention_days',181,'own_full',coalesce((select started<=start_ts and start_ts>=now()-interval '180 days' from conf),false),'own_prior_full',coalesce((select started<=prior_ts and prior_ts>=now()-interval '180 days' from conf),false)),
  'commercial',jsonb_build_object('current',(select data from periods where period='current'),'prior',(select data from periods where period='prior'),'tours',coalesce((select jsonb_agg(t order by confirmed desc,reservations desc) from tours t),'[]'::jsonb),'methods',coalesce((select jsonb_agg(m) from methods m),'[]'::jsonb),
   'paypal_captured_period',(select coalesce(sum(paypal_received_usd),0) from public.beditour_reservations where paypal_received_at>=start_ts and paypal_received_at<end_ts),'net_income',null,'processing_fees',null,'customer_countries',null),
  'web',jsonb_build_object('current',(select data from wp where period='current'),'prior',(select data from wp where period='prior'),'pages',coalesce((select jsonb_agg(p) from pages p),'[]'::jsonb),'sources',coalesce((select jsonb_agg(c) from channels c),'[]'::jsonb),'devices',coalesce((select jsonb_agg(d) from devices d),'[]'::jsonb),'unique_visitors',null,'active_visitors',null,'countries',null,'external',(select result->'external' from lastgrowth),'recorded_readings',coalesce((select jsonb_agg(r order by observed desc) from reads r),'[]'::jsonb)),
  'series',coalesce((select jsonb_agg(jsonb_build_object('date',d.b,'reservations',coalesce(bs.reservations,0),'booked_value',coalesce(bs.booked_value,0),'received',coalesce(bs.received,0),'sessions',coalesce(ws.sessions,0)) order by d.b) from dates d left join bs using(b) left join ws using(b)),'[]'::jsonb),
  'seo',jsonb_build_object('index',(select to_jsonb(i) from index_latest i),'google',(select result->'gsc' from lastgrowth),'google_observed',(select finished from lastgrowth where jsonb_typeof(result->'gsc')='object'),'gsc_error',(select result->'gscError' from lastgrowth),'sitemap_urls',(select result->'locs' from lastgrowth),'articles',(select result->'articleCount' from lastgrowth),'issues',(select jsonb_array_length(result->'issues') from lastgrowth where jsonb_typeof(result->'issues')='array'),'competitors',(select result->'daily'->'competitors' from lastgrowth),'observations',(select count(*) from bt_growth.observations where observed between begin_date and finish),'opportunities',(select count(*) from bt_growth.tasks where engine='SEO' and state='open'),'index_history',coalesce((select jsonb_agg(x order by day) from (select day,checked_at,(select count(*)from jsonb_each(verdicts)) inspected,(select count(*) from jsonb_each_text(verdicts) where value='PASS') indexed from bt_growth.index_history where day between begin_date and finish order by day desc limit 365)x),'[]'::jsonb)),
  'social',jsonb_build_object('config',(select to_jsonb(c) from social_config c),'platforms',coalesce((select jsonb_agg(p order by platform) from social_platforms p),'[]'::jsonb),
   'pending',(select count(*) from bt_social.drafts where state in ('pending','revision')),'scheduled',(select count(*) from bt_social.drafts where state='approved' and published_at is null),
   'published',(select count(*) from bt_social.drafts where published_at>=start_ts and published_at<end_ts),
   'created',(select count(*) from bt_social.media where origin in('generated_graphic','generated_reel','edited_photo') and state='ready' and created_at>=start_ts and created_at<end_ts),
   'library_bytes',(select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted'),
   'social_sessions',(select count(*) from sessions where period='current' and channel in('facebook','instagram','tiktok','social')),
   'social_converted',(select count(*) from stages where period='current' and channel in('facebook','instagram','tiktok','social') and converted),
   'post_sessions',(select count(distinct s.sid) from sessions s join bt_social.post_attribution a using(sid) where s.period='current'),
   'attributed_bookings',(select count(distinct a.booking) from sessions s join bt_social.post_attribution p using(sid) join bt_growth.attribution a using(sid) join bt_notify.orders o on o.id=a.booking where s.period='current' and o.stage in('confirmed','completed')),
   'last_run',(select jsonb_build_object('slot',slot,'state',state,'finished',finished) from bt_social.runs order by slot desc limit 1),
   'research_snapshots',(select count(*) from bt_social.research_snapshots where slot>=start_ts and slot<end_ts),
   'editorial',(select to_jsonb(c)-'id' from bt_social.editorial_config c limit 1)),
  'ai',jsonb_build_object('enabled',(select enabled from conf),'last_run',(select to_jsonb(x) from lastattempt x),'last_success',(select finished from lastgrowth),'decision',(select result->'decision' from lastgrowth),
   'tasks_open',(select count(*) from bt_growth.tasks where state='open'),'tasks_resolved',(select count(*) from bt_growth.tasks where state='resolved' and closed>=start_ts and closed<end_ts),
   'tasks_deferred',(select count(*) from bt_growth.tasks where state='deferred'),
   'runs',(select count(*) from bt_growth.runs where slot>=start_ts and slot<end_ts),'errors',(select count(*) from bt_growth.runs where slot>=start_ts and slot<end_ts and state in('error','partial')),
   'calls',(select coalesce(sum(calls),0) from bt_growth.runs where slot>=start_ts and slot<end_ts),'decisions',(select count(*) from bt_growth.log where at>=start_ts and at<end_ts),
   'engine_tasks',coalesce((select jsonb_agg(x) from (select engine,count(*)filter(where state='open') open,count(*)filter(where state='resolved') resolved from bt_growth.tasks group by engine)x),'[]'::jsonb),
   'recent_history',coalesce((select jsonb_agg(x order by at desc) from (select at,engine,action,confidence,error is not null has_error from bt_growth.log order by at desc limit 8)x),'[]'::jsonb)),
  'infrastructure',(select to_jsonb(i) from infrastructure i)||jsonb_build_object('database_bytes',pg_database_size(current_database()),'storage_library_bytes',(select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted'),'cron',coalesce((select jsonb_agg(c order by jobname) from cron_status c),'[]'::jsonb),
   'notification',coalesce((select jsonb_agg(n order by channel) from notif n),'[]'::jsonb),
   'notification_config',(select jsonb_build_object('active',active,'hook',hook,'checked',checked,'daily',case when d=current_date then daily else 0 end,'monthly',case when date_trunc('month',d)=date_trunc('month',current_date) then monthly else 0 end) from bt_notify.config limit 1),
   'signal_today',(select coalesce(sum(signals),0) from bt_growth.usage where day=today),'quota_source','Límites internos configurados, no factura ni plan del proveedor',
   'security_alerts',null,'site_check_at',(select finished from lastgrowth),'site_audit_pages',(select result->'locs' from lastgrowth))
 ) into v_payload;
 return v_payload;
end $$;
revoke all on function bt_control.overview(integer,date) from public,anon,authenticated,service_role;
create function public.beditour_control_admin(p_days integer default 30,p_end date default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or public.beditour_admin_access() is not true then raise exception 'No autorizado' using errcode='42501';end if;
 return bt_control.overview(p_days,p_end);
end $$;
revoke all on function public.beditour_control_admin(integer,date) from public,anon,authenticated,service_role;
grant execute on function public.beditour_control_admin(integer,date) to authenticated;
create function public.beditour_control_bot(p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 return bt_control.overview(p_days,null);
end $$;
revoke all on function public.beditour_control_bot(integer) from public,anon,authenticated,service_role;
grant execute on function public.beditour_control_bot(integer) to service_role;
