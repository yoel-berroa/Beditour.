-- Beditours AI 2.0. No writes, triggers or new privileges on the booking or payment tables.
create extension if not exists pg_cron;
create schema bt_growth;
revoke all on schema bt_growth from public,anon,authenticated;
grant usage on schema bt_growth to authenticated,anon,service_role;
create table bt_growth.config (
 id int primary key check(id=1), enabled boolean not null default false, started timestamptz not null default now(),
 experiment timestamptz, stopped timestamptz, last_cleanup date
);
insert into bt_growth.config(id) values (1);
create table bt_growth.runs (
 slot timestamptz primary key, state text not null, attempt smallint not null, ticket uuid unique,
 started timestamptz not null, finished timestamptz, error text, result jsonb, calls int default 0
);
create table bt_growth.tasks (
 code text primary key, engine text not null, label text not null, priority numeric not null,
 details jsonb not null, state text not null default 'open', first_seen timestamptz default now(),
 last_seen timestamptz default now(), closed timestamptz
);
create table bt_growth.log (
 id bigint generated always as identity primary key, at timestamptz default now(), engine text not null,
 action text not null, before_state jsonb, after_state jsonb, hypothesis text, outcome text, impact numeric,
 confidence text, next_step text, error text
);
create index bt_log_time on bt_growth.log(at desc);
create table bt_growth.observations (
 kind text not null check(kind in ('organic','question','directory','collaboration','mention','review','competitor_review','ai_citation','ai_competitor')),
 url text not null check(url ~ '^https://[A-Za-z0-9.-]+/' and length(url)<=350 and url !~ '[?#@]'),
 topic text not null check(length(topic) between 3 and 110), note text not null check(length(note) between 6 and 450),
 observed date not null default (now() at time zone 'America/Santo_Domingo')::date,
 primary key(kind,url,topic)
);
create table bt_growth.sessions (
 sid uuid primary key, first_seen timestamptz not null default now(), channel text not null,
 lang text not null, mobile boolean not null, landing text not null, arm text, guide_click boolean not null default false,
 events int not null default 0
);
create index bt_visit_time on bt_growth.sessions(first_seen);
create table bt_growth.pages (
 sid uuid references bt_growth.sessions on delete cascade, page text, stage smallint not null,
 contact boolean not null default false, lcp int, cls numeric, inp int, primary key(sid,page)
);
create table bt_growth.attribution (
 booking uuid primary key, sid uuid not null references bt_growth.sessions on delete cascade, created timestamptz default now()
);
create index bt_booking_session on bt_growth.attribution(sid);
create table bt_growth.usage (day date primary key, signals integer not null);
do $$ declare n text;
begin
 foreach n in array array['config','runs','tasks','log','observations','sessions','pages','attribution','usage'] loop
  execute format('alter table bt_growth.%I enable row level security',n);
  execute format('revoke all on bt_growth.%I from public,anon,authenticated',n);
 end loop;
end $$;
grant select,insert,update on bt_growth.runs,bt_growth.tasks,bt_growth.log,bt_growth.config to service_role;
grant select on bt_growth.sessions,bt_growth.pages,bt_growth.attribution,bt_growth.observations,bt_growth.usage to service_role;
grant usage on sequence bt_growth.log_id_seq to service_role;

-- The narrow, write-only collector has no arbitrary paths, free text, query strings or form fields.
create function bt_growth.signal(ev jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare s uuid; p text:=ev->>'page'; k text:=ev->>'event'; ch text:=ev->>'channel'; lng text:=ev->>'lang';
  d date:=(now() at time zone 'America/Santo_Domingo')::date; a text; level_no int; q int; ride uuid; active boolean;
begin
 if octet_length(ev::text)>650 or jsonb_typeof(ev)<>'object' or
    ev-array['session','page','event','channel','lang','mobile','proof','ref','lcp','inp','cls']::text[]<>'{}'::jsonb or
    (ev->>'session') is null or (ev->>'session') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p is null or p not in ('/','/guias','/guia-saona-o-catalina','/guia-excursiones-punta-cana-en-familia','/guia-que-ver-en-santo-domingo',
      '/guia-recogida-punta-cana-bayahibe','/guia-samana-o-santo-domingo','/isla-saona','/isla-catalina','/santo-domingo','/samana','/buggy','/barco-privado','/lancha-privada')
    or k is null or k not in ('view','start','submit','registered','contact','vitals','guide_click')
    or ch is null or ch not in ('direct','google','bing','search','social','chatgpt','perplexity','claude','gemini','copilot','other','paid')
    or lng is null or lng not in ('es','en','de','pt','fr','it','other') or jsonb_typeof(ev->'mobile') is distinct from 'boolean'
 then return '{}'::jsonb; end if;
 select experiment is not null and stopped is null into active from bt_growth.config where enabled;
 if not found then return '{}'::jsonb; end if;
 s:=(ev->>'session')::uuid;
 insert into bt_growth.usage values(d,1) on conflict(day) do update set signals=bt_growth.usage.signals+1 where bt_growth.usage.signals<3500 returning signals into q;
 if not found then return '{}'::jsonb; end if;
 if k='view' then
  insert into bt_growth.sessions(sid,channel,lang,mobile,landing) values(s,ch,lng,(ev->>'mobile')::boolean,p) on conflict do nothing;
 end if;
 update bt_growth.sessions set events=events+1,
  arm=case when active and p='/guias' and k='view' and arm is null then (case when random()<0.5 then 'A' else 'B' end) else arm end,
  guide_click=guide_click or (k='guide_click' and p='/guias' and arm is not null)
 where sid=s and events<32 and first_seen>now()-interval '6 hours' returning arm into a;
 if not found then return '{}'::jsonb; end if;
 level_no:=case k when 'start' then 2 when 'submit' then 3 else 1 end;
 if k='registered' and (ev->>'proof') ~ '^[0-9a-f-]{36}$' then
  select r.id into ride from public.beditour_reservations r where request_id=(ev->>'proof')::uuid and reference=ev->>'ref'
  and created_at>now()-interval '10 minutes' and r.excursion=case p when '/isla-saona' then 'Isla Saona' when '/isla-catalina' then 'Isla Catalina'
  when '/santo-domingo' then 'Santo Domingo' when '/samana' then 'Samaná' when '/buggy' then 'Buggy' when '/barco-privado' then 'Barco privado' when '/lancha-privada' then 'Lancha privada' end;
  if ride is not null then
    insert into bt_growth.attribution(booking,sid) values(ride,s) on conflict do nothing;
    if found then level_no:=4; end if;
  end if;
 end if;
 insert into bt_growth.pages(sid,page,stage,contact,lcp,cls,inp)
 values(s,p,level_no,k='contact',
  case when k='vitals' and (ev->>'lcp')::integer between 1 and 90000 then (ev->>'lcp')::integer end,
  case when k='vitals' and (ev->>'cls')::numeric between 0 and 10 then round((ev->>'cls')::numeric,3) end,
  case when k='vitals' and (ev->>'inp')::integer between 1 and 60000 then (ev->>'inp')::integer end)
 on conflict(sid,page) do update set stage=greatest(excluded.stage,bt_growth.pages.stage),contact=excluded.contact or bt_growth.pages.contact,
  lcp=coalesce(excluded.lcp,bt_growth.pages.lcp),cls=coalesce(excluded.cls,bt_growth.pages.cls),inp=coalesce(excluded.inp,bt_growth.pages.inp);
 return jsonb_build_object('arm',case when active and p='/guias' then a end);
exception when data_exception then return '{}'::jsonb;
end $$;
revoke all on function bt_growth.signal from public,authenticated,anon;
grant execute on function bt_growth.signal to anon;
create function public.beditour_signal(ev jsonb) returns jsonb language sql security invoker set search_path='' as $$select bt_growth.signal(ev)$$;
revoke all on function public.beditour_signal from public,authenticated,anon;
grant execute on function public.beditour_signal to anon;

-- Aggregated only. The operator and analysis worker never get names or contact data.
create function bt_growth.metrics() returns jsonb language sql stable security invoker set search_path='' as $$
 with ss as materialized (
 select s.*,coalesce(b.confirmed,0) as confirmed,coalesce(b.received,0) as received,coalesce(b.requests,0) requests
 from bt_growth.sessions s left join (
 select a.sid,count(*) filter(where r.reservation_status in ('confirmed','completed')) confirmed,
 sum(case when r.payment_status='paid' then r.total_usd else coalesce(r.paypal_received_usd,0) end) filter(where r.reservation_status in ('confirmed','completed')) received,
 count(*) requests from bt_growth.attribution a join public.beditour_reservations r on r.id=a.booking group by a.sid) b on b.sid=s.sid
 where first_seen>=now()-interval '180 days'),
 recent as materialized (select * from ss where first_seen>=now()-interval '30 days'),
 views as materialized (select p.*,s.mobile from bt_growth.pages p join recent s using(sid)),
 windows as (select n, count(*) filter(where w=1) visits,count(*) filter(where w=2) prior,
 coalesce(sum(confirmed) filter(where w=1),0) bookings,coalesce(sum(confirmed) filter(where w=2),0) previous_bookings,
 count(*) filter(where w=1 and confirmed>0) converted,
 coalesce(sum(received) filter(where w=1),0) received, coalesce(sum(requests) filter(where w=1),0) forms,
 (now()-c.started>=make_interval(days=>2*n)) comparable
 from bt_growth.config c cross join unnest(array[7,14,30,60,90]) n left join lateral
  (select case when first_seen>=now()-make_interval(days=>n) then 1 else 2 end w,confirmed,received,requests from ss where first_seen>=now()-make_interval(days=>2*n)) s on true
 group by n,c.started),
 by_source as (select channel,count(*) visits,sum(confirmed) bookings,sum(received) received from recent group by channel),
 by_lang as (select lang,count(*) visits,sum(confirmed) bookings from recent group by lang),
 by_page as (select page,count(*) visits,count(*)filter(where stage>=2) starts,count(*)filter(where stage>=3) submits,
 count(*)filter(where stage>=4) forms,count(*)filter(where contact) contacts from views group by page),
 by_tour as (select r.excursion, count(*) requests,count(*)filter(where reservation_status in ('confirmed','completed')) confirmed,
 count(*)filter(where a.sid is not null and reservation_status in ('confirmed','completed')) attributed,
 sum(case when payment_status='paid' then total_usd else coalesce(paypal_received_usd,0) end) filter(where a.sid is not null and reservation_status in ('confirmed','completed')) received
 from public.beditour_reservations r left join bt_growth.attribution a on a.booking=r.id where r.created_at>=now()-interval '30 days' group by r.excursion),
 performance as (select mobile,count(lcp) nlcp,count(cls) ncls,count(inp) ninp,
 percentile_disc(0.75) within group(order by lcp) lcp,percentile_disc(0.75) within group(order by cls) cls,percentile_disc(0.75) within group(order by inp) inp from views group by mobile),
 experiment as (select arm, count(*) sample,count(*)filter(where guide_click) clicks from ss where arm is not null group by arm)
 select jsonb_build_object('windows',(select jsonb_agg(w order by n) from windows w),'sources',(select jsonb_agg(t) from by_source t),
 'languages',(select jsonb_agg(t) from by_lang t),'pages',(select jsonb_agg(t order by visits desc) from by_page t),
 'tours',(select jsonb_agg(t) from by_tour t),'vitals',(select jsonb_agg(t) from performance t),
 'ab',(select jsonb_agg(t) from experiment t),'started',(select started from bt_growth.config))
$$;
revoke all on function bt_growth.metrics from public,anon,authenticated;
grant execute on function bt_growth.metrics to service_role;
-- One ticket per hourly slot. Advisory lock covers dispatch; a lease covers the HTTP cycle.
create function bt_growth.dispatch() returns text language plpgsql security invoker set search_path='' as $$
declare h timestamptz:=date_trunc('hour',now(),'UTC'); r bt_growth.runs%rowtype; token uuid:=gen_random_uuid();
 day_rd date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if not pg_try_advisory_xact_lock(19021240) then return 'busy'; end if;
 if not exists(select from bt_growth.config where enabled) then return 'off'; end if;
 if exists(select from bt_growth.runs where state in ('queued','running') and started>now()-interval '4 minutes') then return 'busy'; end if;
 update bt_growth.runs set state='error',error='Venció el tiempo de ejecución',ticket=null,finished=now()
  where state in ('queued','running') and started<=now()-interval '4 minutes';
 select * into r from bt_growth.runs where slot=h;
 if found and (r.state in ('ok','partial') or r.attempt>=3 or now()-r.started<make_interval(mins=>case when r.attempt=1 then 4 else 9 end)) then return 'skip'; end if;
 if (select last_cleanup is distinct from day_rd from bt_growth.config) then
   delete from bt_growth.runs where slot<now()-interval '100 days';
   delete from bt_growth.sessions where first_seen<now()-interval '181 days';
   delete from bt_growth.usage where day<day_rd-181;
   delete from bt_growth.log where at<now()-interval '365 days';
   delete from bt_growth.observations where observed<day_rd-365;
   delete from bt_growth.tasks where state='resolved' and closed<now()-interval '180 days';
   delete from cron.job_run_details where jobid in (select jobid from cron.job where jobname='beditours-growth') and start_time<now()-interval '14 days';
   update bt_growth.config set last_cleanup=day_rd;
 end if;
 if pg_database_size(current_database())>400000000 then return 'storage_limit'; end if;
 insert into bt_growth.runs(slot,state,attempt,ticket,started) values(h,'queued',1,token,now())
 on conflict(slot) do update set state='queued',attempt=bt_growth.runs.attempt+1,ticket=token,started=now(),finished=null;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/growth-cycle',
 headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY'),
 body:=jsonb_build_object('ticket',token),timeout_milliseconds:=110000);
 return 'queued';
end $$;
revoke all on function bt_growth.dispatch from public,authenticated,anon,service_role;

create function public.beditour_growth_claim(p_ticket uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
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
 'previous',prev,'metrics',bt_growth.metrics(),
 'experiment',(select experiment from bt_growth.config),'stop',(select stopped from bt_growth.config),
 'inputs',(select jsonb_agg(t) from (select * from bt_growth.observations order by observed desc,kind,url limit 50) t),
 'memory',(select jsonb_agg(t) from (select code,state,priority,first_seen,last_seen from bt_growth.tasks order by last_seen desc limit 80) t));
end $$;
revoke all on function public.beditour_growth_claim from public,anon,authenticated;
grant execute on function public.beditour_growth_claim to service_role;

create function public.beditour_growth_finish(p_ticket uuid,p_result jsonb) returns boolean language plpgsql security invoker set search_path='' as $$
declare r bt_growth.runs%rowtype; e jsonb; previous bt_growth.tasks%rowtype; outcome text:=p_result->>'state';
begin
 if outcome not in ('ok','partial','error') or octet_length(p_result::text)>115000 or jsonb_array_length(p_result->'tasks')>45 then raise exception 'invalid cycle'; end if;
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
       state=case when bt_growth.tasks.state='resolved' and bt_growth.tasks.closed<now()-interval '30 days' then 'open' else bt_growth.tasks.state end;
  if previous.code is null or abs(previous.priority-(e->>'score')::numeric)>=10 then
    insert into bt_growth.log(engine,action,before_state,after_state,hypothesis,outcome,confidence,next_step)
    values(e->>'engine',e->>'code',jsonb_build_object('priority',previous.priority),jsonb_build_object('priority',e->'score'),
     e->>'why','Priorizada',e->>'confidence',e->>'label');
  end if;
 end loop;
 if not coalesce((p_result->>'incomplete')::boolean,true) then
   with closed as (update bt_growth.tasks set state='resolved',closed=now() where state='open' and code like 'tech:%' and last_seen<now() returning *)
   insert into bt_growth.log(engine,action,before_state,after_state,outcome,next_step)
    select engine,code,'"open"','"resolved"','La última auditoría dejó de reproducir el error','Vigilar el siguiente ciclo' from closed;
 end if;
 for e in select value from jsonb_array_elements(p_result->'changes') loop
  insert into bt_growth.log(engine,action,before_state,after_state,hypothesis,outcome,confidence,next_step,impact)
    values(e->>'engine',e->>'action',e->'before',e->'after',e->>'hypothesis',e->>'outcome',e->>'confidence',e->>'next',(e->>'impact')::numeric);
 end loop;
 if p_result->>'experiment'='start' then update bt_growth.config set experiment=now() where experiment is null; end if;
 if p_result->>'experiment'='stop' then update bt_growth.config set stopped=now() where experiment is not null and stopped is null; end if;
 return true;
end $$;
revoke all on function public.beditour_growth_finish from public,anon,authenticated;
grant execute on function public.beditour_growth_finish to service_role;

create function bt_growth.dashboard(cmd jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare item bt_growth.tasks%rowtype; verb text:=cmd->>'action';
begin
 if not beditour_private.is_admin() then raise insufficient_privilege; end if;
 if verb in ('resolved','open','deferred') then
   select * into strict item from bt_growth.tasks where code=cmd->>'code' for update;
   update bt_growth.tasks set state=verb,closed=case when verb='open' then null else now() end where code=item.code;
   insert into bt_growth.log(engine,action,before_state,after_state,outcome,next_step)
    values(item.engine,item.code,to_jsonb(item.state),to_jsonb(verb),'Decisión del administrador','Revisar métricas');
 elsif verb in ('pause','resume') then
   update bt_growth.config set enabled=(verb='resume');
   insert into bt_growth.log(engine,action,outcome) values('Central',verb,'Decisión del administrador');
 elsif verb is distinct from 'read' then raise exception 'invalid command'; end if;
 return jsonb_build_object(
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
revoke all on function bt_growth.dashboard from public,anon,authenticated;
grant execute on function bt_growth.dashboard to authenticated;
create function public.beditour_growth(cmd jsonb) returns jsonb language sql security invoker set search_path='' as $$select bt_growth.dashboard(cmd)$$;
revoke all on function public.beditour_growth from public,anon,authenticated;
grant execute on function public.beditour_growth to authenticated;
create function bt_growth.observe(k text,u text,t text,n text) returns void language sql security invoker set search_path='' as $$
 insert into bt_growth.observations(kind,url,topic,note) values(k,u,t,n)
 on conflict(kind,url,topic) do update set note=excluded.note,observed=excluded.observed
$$;
revoke all on function bt_growth.observe from public,anon,authenticated,service_role;
notify pgrst,'reload schema';
