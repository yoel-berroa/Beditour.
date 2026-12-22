create schema bt_notify;
revoke all on schema bt_notify from public,anon,authenticated;
grant usage on schema bt_notify to service_role;
create table bt_notify.calls(id uuid primary key default gen_random_uuid(),kind text not null, made timestamptz default now(), claimed timestamptz, result jsonb, request bigint);
alter table bt_notify.calls enable row level security;
revoke all on bt_notify.calls from public,anon,authenticated;
grant select,update on bt_notify.calls to service_role;
-- Requires the gateway credential already provisioned inside Vault.
do $check$ begin
 if not exists(select 1 from vault.secrets where name='bt_notify_gateway') then raise exception 'missing gateway'; end if;
end $check$;

create or replace function bt_notify.wake(k text) returns bigint language plpgsql security definer set search_path='' as $b$
declare t uuid; rid bigint;
begin
 insert into bt_notify.calls(kind) values(k) returning id into t;
 select net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/beditours-dispatch',
 headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='bt_notify_gateway')),
 body:=jsonb_build_object('dispatch',t),timeout_milliseconds:=60000) into rid;
 update bt_notify.calls set request=rid where id=t;
 return rid;
end $b$;
revoke all on function bt_notify.wake(text) from public,anon,authenticated,service_role;

create function bt_notify.owner_email() returns text language sql stable security definer set search_path='' as $$select (select email from beditour_private.admin_emails)$$;
revoke all on function bt_notify.owner_email() from public,anon,authenticated;
grant execute on function bt_notify.owner_email() to service_role;
create or replace function public.bt_notify_call(ticket uuid, report jsonb default null) returns jsonb language plpgsql set search_path='' as $b$
declare k text; owner_mail text;
begin
 if report is not null then
   update bt_notify.calls set result=report where id=ticket and claimed is not null and result is null;
   return null;
 end if;
 update bt_notify.calls set claimed=now() where id=ticket and made>now()-interval '3 minutes' and claimed is null returning kind into k;
 if not found then return null; end if;
 owner_mail:=bt_notify.owner_email();
 return jsonb_build_object('kind',k,'email',owner_mail);
end $b$;
revoke all on function public.bt_notify_call(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_call(uuid,jsonb) to service_role;
notify pgrst,'reload schema';
alter table public.beditour_reservations add column notice_lang text not null default 'es' check (notice_lang in ('es','en','fr','pt','it','de'));
create table bt_notify.config(id boolean primary key default true check(id), active boolean default false, started timestamptz, d date default current_date, daily int default 1, monthly int default 1, warned date, next_tg timestamptz, last_alert timestamptz, hook boolean default false, guides jsonb default '[]', checked timestamptz, read_mail boolean default false);
insert into bt_notify.config default values;
create table bt_notify.contact(booking uuid primary key references public.beditour_reservations on delete cascade, contacted timestamptz, pickup_time time, meeting text check(length(meeting)<=200), memo text check(length(memo)<=800), rev int default 0);
create table bt_notify.jobs(id uuid primary key default gen_random_uuid(),booking uuid not null references public.beditour_reservations on delete cascade, channel text not null check(channel in ('admin','client','telegram')), created timestamptz default clock_timestamp(),state text default 'pending', due timestamptz default now(), attempts int default 0, generation int default 0, lease uuid, first_try timestamptz, payload jsonb, accepted timestamptz, provider_id text, event text, issue text, unique(booking,channel));
create index bt_notify_due on bt_notify.jobs(due) where state in ('pending','sending','quota');
create table bt_notify.history(job uuid references bt_notify.jobs on delete cascade, at timestamptz default clock_timestamp(),attempt int, state text, issue text);
create index bt_notify_hist on bt_notify.history(job,at);
create table bt_notify.bot_updates(id bigint primary key, at timestamptz default now());
create table bt_notify.prompts(id bigint primary key, booking uuid references public.beditour_reservations on delete cascade, field text, expires timestamptz default now()+interval '15 minutes');
alter table bt_notify.config enable row level security;
alter table bt_notify.contact enable row level security;
alter table bt_notify.jobs enable row level security;
alter table bt_notify.history enable row level security;
alter table bt_notify.bot_updates enable row level security;
alter table bt_notify.prompts enable row level security;
revoke all on all tables in schema bt_notify from public,anon,authenticated;
grant select,insert,update,delete on all tables in schema bt_notify to service_role;
create function bt_notify.enqueue(b uuid) returns void language sql set search_path='' as $$
 insert into bt_notify.jobs(booking,channel) select b,unnest(array['admin','client','telegram']) on conflict do nothing;
$$;
create function bt_notify.on_insert() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (select active from bt_notify.config) then
  perform bt_notify.enqueue(new.id);
  begin perform bt_notify.wake('drain'); exception when others then null; end;
 end if;
 return new;
exception when others then return new;
end $$;
create function bt_notify.recover() returns void language plpgsql security definer set search_path='' as $$
declare c bt_notify.config; b uuid;
begin
 select * into c from bt_notify.config;
 if not c.active then return; end if;
 for b in select r.id from public.beditour_reservations r where r.created_at>=c.started and
  (select count(*) from bt_notify.jobs j where j.booking=r.id)<3 limit 25 loop perform bt_notify.enqueue(b);end loop;
 update bt_notify.jobs set payload=null where payload is not null and (state in ('accepted','failed','review') or first_try<now()-interval '24 hours');
 delete from bt_notify.calls where made<now()-interval '7 days';
 delete from bt_notify.bot_updates where at<now()-interval '3 days';
 delete from bt_notify.prompts where expires<now();
 if exists(select from bt_notify.jobs where state in ('pending','sending','quota') and due<=now()) then perform bt_notify.wake('drain');end if;
 if c.checked is null or c.checked<now()-interval '6 hours' then perform bt_notify.wake('health');end if;
end $$;
revoke execute on all functions in schema bt_notify from public,anon,authenticated;
create function public.bt_notify_claim(lane text) returns jsonb language plpgsql set search_path='' as $$
declare c bt_notify.config;j bt_notify.jobs; datum jsonb; today date:=(now() at time zone 'UTC')::date;
begin
 select * into c from bt_notify.config for update;
 if not c.active then return null; end if;
 if today<>c.d then
  update bt_notify.config set daily=0,monthly=case when date_trunc('month',d)=date_trunc('month',today) then monthly else 0 end,d=today where id returning * into c;
 end if;
 if lane='telegram' and c.next_tg>clock_timestamp() then return null;end if;
 select * into j from bt_notify.jobs where state in ('pending','quota','sending') and due<=clock_timestamp() and
 (channel='telegram')=(lane='telegram') order by created for update skip locked limit 1;
 if not found then return null;end if;
 if (j.state='sending' and j.channel='telegram') or (j.first_try<now()-interval '23 hours' and (j.state='sending' or j.issue='uncertain')) then
  update bt_notify.jobs set state='review',issue='uncertain',lease=null where id=j.id;
  insert into bt_notify.history values(j.id,now(),j.attempts,'review','uncertain');return null;
 end if;
 if lane<>'telegram' then
  if c.daily>=100 or c.monthly>=3000 then
   update bt_notify.jobs set state='quota',issue='quota',due=case when c.monthly>=3000 then date_trunc('month',now())+interval '1 month 1 minute' else today+interval '1 day 1 minute' end
   where channel<>'telegram' and state in ('pending','quota') and due<=now();return null;
  end if;
  update bt_notify.config set daily=daily+1,monthly=monthly+1 where id;
 else
  update bt_notify.config set next_tg=clock_timestamp()+interval '1.1 seconds' where id;
 end if;
 select jsonb_build_object('reference',reference,'customer',customer_name,'tour',excursion,'origin',origin,'date',excursion_date,'pickup',pickup,'phone',whatsapp,'email',email,'adults',adults,'children',children,'infants',infants,'people',passenger_count,'size',group_size,'double',buggy_double,'family',buggy_family,'kayo',buggy_kayo,'kayoFamily',buggy_kayo_family,'atv',buggy_atv,'shift',buggy_shift,'total',total_usd,'deposit',coalesce(paypal_received_usd,0),'received',case when payment_status='paid' then total_usd else coalesce(paypal_received_usd,0) end,'method',payment_method,'paid',payment_status,'status',reservation_status,'availability',availability,'notes',notes,'created',created_at,'lang',notice_lang,'consent',whatsapp_opt_in_at is not null,'zone',hotel_zone) into datum from public.beditour_reservations where id=j.booking;
 update bt_notify.jobs set state='sending',attempts=attempts+1,lease=gen_random_uuid(),due=now()+interval '2 minutes',first_try=coalesce(first_try,now()),payload=coalesce(payload,datum) where id=j.id returning * into j;
 insert into bt_notify.history values(j.id,now(),j.attempts,'sending',null);
 return jsonb_build_object('lease',j.lease,'key',j.id::text||'-'||j.generation,'channel',j.channel,'data',j.payload);
end $$;
create function public.bt_notify_done(p jsonb) returns jsonb language plpgsql set search_path='' as $$
declare j bt_notify.jobs; s text:=p->>'state'; why text:=p->>'issue'; wait_s int;
begin
 perform 1 from bt_notify.config for update;
 select * into j from bt_notify.jobs where lease=(p->>'lease')::uuid and state='sending' for update;
 if not found then return to_jsonb(false);end if;
 if s='pending' and j.attempts>=6 then s:=case when why='uncertain' then 'review' else 'failed' end;end if;
 wait_s:=greatest(coalesce((p->>'wait')::int,0),(array[60,300,900,3600,14400,21600])[least(6,j.attempts)]);
 if j.channel<>'telegram' then
  update bt_notify.config set daily=greatest(daily,coalesce((p->>'day')::int,0),case when why='daily_quota_exceeded' then 100 else 0 end),
   monthly=greatest(monthly,coalesce((p->>'month')::int,0),case when why='monthly_quota_exceeded' then 3000 else 0 end) where id;
 end if;
 update bt_notify.jobs set state=s,issue=why,lease=null,provider_id=p->>'provider',accepted=case when s='accepted' then clock_timestamp() end,
 due=now()+make_interval(secs=>wait_s),payload=case when s in ('pending','quota') then payload end where id=j.id;
 insert into bt_notify.history values(j.id,now(),j.attempts,s,why);
 return to_jsonb(true);
end $$;
revoke all on function public.bt_notify_claim(text),public.bt_notify_done(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_claim(text),public.bt_notify_done(jsonb) to service_role;
notify pgrst,'reload schema';
create view bt_notify.orders with (security_invoker=true) as select r.id,r.reference,r.customer_name,r.excursion,r.excursion_date,r.reservation_status,r.total_usd,r.created_at,r.payment_status,r.payment_method,r.availability,
case when r.payment_status='paid' then r.total_usd else coalesce(r.paypal_received_usd,0) end received,
case when r.reservation_status='cancelled' or r.availability='rejected' then 'cancelled' when r.reservation_status='confirmed' and r.payment_method='online' and r.payment_status='pending' and coalesce(r.paypal_received_usd,0)=0 then 'pending' else r.reservation_status end stage,
c.contacted,c.pickup_time,c.meeting from public.beditour_reservations r left join bt_notify.contact c on c.booking=r.id;
create function bt_notify.summary() returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('bookings',(select count(*) from public.beditour_reservations),'tracked',count(distinct booking),
 'admin',count(*) filter(where channel='admin' and accepted is not null),'client',count(*) filter(where channel='client' and accepted is not null),'telegram',count(*) filter(where channel='telegram' and accepted is not null),
 'delivered',count(*) filter(where event in ('delivered','opened','clicked','confirmed')),'opened',count(*) filter(where event='opened'),
 'rejected',count(*) filter(where event in ('bounced','failed','suppressed') or issue='rejected'),
 'pending',count(*) filter(where state in ('pending','quota','sending')),'failed',count(*) filter(where state='failed'),'review',count(*) filter(where state='review'),
 'retry',coalesce((select count(*) from bt_notify.history where state='sending' and attempt>1),0),
 'seconds',round(avg(extract(epoch from accepted-created)),1),'quota',(select jsonb_build_object('day',case when d=current_date then daily else 0 end,'month',case when date_trunc('month',d)=date_trunc('month',current_date) then monthly else 0 end,'hook',hook,'active',active,'checked',checked,'events',read_mail) from bt_notify.config),
 'providers',(select jsonb_object_agg(channel,jsonb_build_array(state,issue,accepted)) from (select distinct on(channel) channel,state,issue,accepted from bt_notify.jobs order by channel,created desc) z),
 'size',pg_database_size(current_database())/1048576) from bt_notify.jobs;
$$;
create function bt_notify.manage(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare op text:=p->>'op'; b uuid; c bt_notify.contact;j bt_notify.jobs; v text:=trim(p->>'value');
begin
 if current_setting('role',true) is distinct from 'service_role' and not coalesce(beditour_private.is_admin(),false) then raise insufficient_privilege;end if;
 if op='stats' then return bt_notify.summary(); end if;
 select id into strict b from public.beditour_reservations where reference=p->>'ref';
 if op='record' then
  return jsonb_build_object('contact',(select to_jsonb(a)-'booking' from bt_notify.contact a where booking=b),'jobs',
   (select jsonb_agg(jsonb_build_object('channel',channel,'state',state,'issue',issue,'at',accepted,'event',event,'attempts',attempts,'history',(select jsonb_agg(jsonb_build_array(h.at,h.state,h.issue) order by h.at) from bt_notify.history h where h.job=q.id))) from bt_notify.jobs q where booking=b));
 elsif op='retry' then
  select * into strict j from bt_notify.jobs where booking=b and channel=p->>'channel' for update;
  if j.state not in ('review','failed') or (j.state='review' and (p->>'confirm') is distinct from 'yes') then raise exception 'check_delivery';end if;
  update bt_notify.jobs set state='pending',due=now(),payload=null,first_try=null,attempts=0,generation=generation+1,issue=null where id=j.id;
  insert into bt_notify.history values(j.id,now(),0,'manual',null);
  perform bt_notify.wake('drain');return to_jsonb(true);
 elsif op in ('contact','time','meeting','edit') then
  insert into bt_notify.contact(booking) values(b) on conflict do nothing;
  select * into c from bt_notify.contact where booking=b for update;
  if op='edit' then
   if (p->>'rev')::int is distinct from c.rev then raise exception 'stale';end if;
   c.contacted:=case when (p->>'contact')::boolean then coalesce(c.contacted,now()) end;
   c.memo:=nullif(trim(p->>'memo'),''); c.meeting:=nullif(trim(p->>'meeting'),'');v:=nullif(p->>'time','');
  elsif op='contact' then c.contacted:=coalesce(c.contacted,now());
  elsif op='meeting' then
   if coalesce(length(v),0)<2 or length(v)>200 then raise exception 'invalid';end if;c.meeting:=v;
  end if;
  if op in ('time','edit') then
   if (op='time' and v is null) or v!~'^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'invalid';end if;
   c.pickup_time:=v::time;
  end if;
  update bt_notify.contact set contacted=c.contacted,pickup_time=c.pickup_time,meeting=c.meeting,memo=c.memo,rev=rev+1 where booking=b;return to_jsonb(true);
 end if;raise exception 'invalid';
end $$;
revoke all on function bt_notify.summary(),bt_notify.manage(jsonb) from public,anon,authenticated;
grant usage on schema bt_notify to authenticated;
grant execute on function bt_notify.manage(jsonb) to service_role,authenticated;
create function public.bt_notify_manage(p jsonb) returns jsonb language sql set search_path='' as $$ select bt_notify.manage(p) $$;
revoke all on function public.bt_notify_manage(jsonb) from public,anon;
grant execute on function public.bt_notify_manage(jsonb) to authenticated,service_role;
create function bt_notify.bot(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare op text:=p->>'op'; k text:=p->>'key'; day_rd date:=(now() at time zone 'America/Santo_Domingo')::date;
 result jsonb; c bt_notify.config; start_day date; skip_rows int:=greatest(0,coalesce((p->>'offset')::int,0));
begin
 if op='update' then
  insert into bt_notify.bot_updates values((p->>'id')::bigint,now()) on conflict do nothing;return to_jsonb(found);
 elsif op='prompt' then
  insert into bt_notify.prompts(id,booking,field) select (p->>'id')::bigint,id,k from public.beditour_reservations where reference=p->>'ref';return to_jsonb(found);
 elsif op='answer' then
  delete from bt_notify.prompts t using public.beditour_reservations r where t.id=(p->>'id')::bigint and t.expires>now() and t.booking=r.id returning jsonb_build_object('ref',r.reference,'op',t.field) into result;return result;
 elsif op='list' then
  select jsonb_agg(row_to_json(z)) into result from (select reference,excursion,excursion_date,customer_name,stage,pickup_time,contacted,total_usd-received balance from bt_notify.orders where
    case k when 'new' then (created_at at time zone 'America/Santo_Domingo')::date=day_rd
    when 'today' then excursion_date=day_rd and stage<>'cancelled' when 'tomorrow' then excursion_date=day_rd+1 and stage<>'cancelled'
    when 'next' then excursion_date>=day_rd and stage not in ('cancelled','completed')
    when 'contacted' then contacted is not null when 'uncontacted' then contacted is null and stage not in ('cancelled','completed')
    when 'times' then pickup_time is not null and stage<>'cancelled' when 'missing' then pickup_time is null and stage not in ('cancelled','completed')
    when 'unpaid' then payment_status='pending' and stage<>'cancelled' when 'paid' then received>0
    when 'confirmed' then stage='confirmed' when 'cancelled' then stage='cancelled' else false end
    order by excursion_date,created_at desc,reference offset skip_rows limit 7) z;
  return coalesce(result,'[]');
 elsif op='sales' then
  start_day:=case k when 'day' then day_rd when 'week' then date_trunc('week',day_rd)::date when 'month' then date_trunc('month',day_rd)::date else date '2000-01-01' end;
  return (select jsonb_build_object('n',count(*),'total',coalesce(sum(total_usd) filter(where stage in ('confirmed','completed')),0),'paid',coalesce(sum(received),0),'balance',coalesce(sum(total_usd-received),0)) from bt_notify.orders where stage<>'cancelled' and (created_at at time zone 'America/Santo_Domingo')::date>=start_day);
 elsif op='ai' then
  return jsonb_build_object('active',(select enabled from bt_growth.config limit 1),'run',(select jsonb_build_array(state,finished) from bt_growth.runs order by started desc limit 1),
  'pages',(select discovered from bt_growth.readings where source='sitemap' order by day desc limit 1),'guides',(select guides from bt_notify.config),
  'traffic',(select jsonb_build_array(day,visits) from bt_growth.readings where source='cloudflare' order by day desc limit 1),
  'sessions',(select count(*) from bt_growth.sessions where first_seen>now()-interval '24 hours'),
  'errors',(select count(*) from bt_growth.runs where started>now()-interval '24 hours' and error is not null),
  'alerts',(select jsonb_agg(label) from (select label from bt_growth.tasks where state='open' order by last_seen desc limit 6)t));
 elsif op='health' then
  update bt_notify.config set hook=(p->>'hook')::boolean,checked=now(),guides=coalesce(p->'guides',guides) where id;return to_jsonb(true);
 elsif op='alert' then
  select * into c from bt_notify.config for update;
  if c.last_alert>now()-interval '6 hours' then return null;end if;
  if (c.daily>=80 and c.warned is distinct from current_date) or c.monthly>=2400 or pg_database_size(current_database())>=400000000 or (not c.hook and c.checked is not null) or exists(select from bt_notify.jobs where state in ('review','failed','quota') or (state in ('sending','pending') and created<now()-interval '20 minutes')) then
   update bt_notify.config set last_alert=now(),warned=current_date where id;return bt_notify.summary();
  end if;return null;
 elsif op='alert_mail' then
  update bt_notify.config set daily=daily+1,monthly=monthly+1 where daily<100 and monthly<3000 and d=current_date;return to_jsonb(found);
 end if;return null;
end $$;
revoke all on function bt_notify.bot(jsonb) from public,anon,authenticated;
grant execute on function bt_notify.bot(jsonb) to service_role;
create function public.bt_notify_bot(p jsonb) returns jsonb language sql set search_path='' as $$ select bt_notify.bot(p) $$;
revoke all on function public.bt_notify_bot(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_bot(jsonb) to service_role;
notify pgrst,'reload schema';
create index if not exists bt_notify_prompt_booking on bt_notify.prompts(booking);
alter table bt_notify.history add column history_id bigint generated always as identity primary key;
create unique index bt_notify_lease on bt_notify.jobs(lease) where lease is not null;
create index bt_notify_provider on bt_notify.jobs(provider_id) where provider_id is not null;
create index bt_notify_calls_created on bt_notify.calls(made);
do $policy$
declare t text;
begin
 foreach t in array array['config','jobs','history','contact','calls','bot_updates','prompts'] loop
  execute format('create policy server_only on bt_notify.%I for all to service_role using (true) with check (true)',t);
 end loop;
end $policy$;
create table bt_notify.events(id text primary key,created timestamptz default now());
alter table bt_notify.events enable row level security;
create policy server_only on bt_notify.events for all to service_role using(true) with check(true);
revoke all on bt_notify.events from public,anon,authenticated;
grant select,insert,delete on bt_notify.events to service_role;
create function public.bt_notify_event(p jsonb) returns jsonb language plpgsql set search_path='' as $$
declare j bt_notify.jobs; ev text:=p->>'event';
begin
 if ev not in ('delivered','opened','bounced','failed','suppressed','complained','clicked') then return to_jsonb(false);end if;
 select * into j from bt_notify.jobs where provider_id=p->>'provider' and channel<>'telegram' and state='accepted' for update;
 if not found then return to_jsonb(false);end if;
 insert into bt_notify.events(id) values(p->>'id') on conflict do nothing;
 if not found then return to_jsonb(true);end if;
 update bt_notify.jobs set event=case when event in ('bounced','failed','suppressed','complained') then event when event in ('clicked','opened') and ev='delivered' then event else ev end where id=j.id;
 insert into bt_notify.history(job,at,attempt,state,issue) values(j.id,now(),j.attempts,ev,'Resend');
 update bt_notify.config set read_mail=true where id;
 delete from bt_notify.events where created<now()-interval '14 days';
 return to_jsonb(true);
end $$;
revoke all on function public.bt_notify_event(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_event(jsonb) to service_role;
notify pgrst,'reload schema';
create or replace function bt_notify.manage(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare op text:=p->>'op'; b uuid; c bt_notify.contact;j bt_notify.jobs; v text:=trim(p->>'value');
begin
 if current_setting('role',true) is distinct from 'service_role' and not coalesce(beditour_private.is_admin(),false) then raise insufficient_privilege;end if;
 if op='stats' then return bt_notify.summary(); end if;
 select id into strict b from public.beditour_reservations where reference=p->>'ref';
 if op='record' then
  return jsonb_build_object('contact',(select to_jsonb(a)-'booking' from bt_notify.contact a where booking=b),'jobs',
   (select jsonb_agg(jsonb_build_object('channel',channel,'state',state,'issue',issue,'at',accepted,'event',event,'attempts',attempts,'history',(select jsonb_agg(jsonb_build_array(h.at,h.state,h.issue) order by h.at) from bt_notify.history h where h.job=q.id))) from bt_notify.jobs q where booking=b));
 elsif op='attest' then
  update bt_notify.jobs set event='confirmed' where booking=b and channel=p->>'channel' and channel in ('client','admin') and state='accepted' and event is null returning * into strict j;
  insert into bt_notify.history(job,at,attempt,state,issue) values(j.id,now(),j.attempts,'confirmed','Confirmación manual de recepción');
  return to_jsonb(true);
 elsif op='retry' then
  select * into strict j from bt_notify.jobs where booking=b and channel=p->>'channel' for update;
  if j.state not in ('review','failed') or (j.state='review' and (p->>'confirm') is distinct from 'yes') then raise exception 'check_delivery';end if;
  update bt_notify.jobs set state='pending',due=now(),payload=null,first_try=null,attempts=0,generation=generation+1,issue=null where id=j.id;
  insert into bt_notify.history values(j.id,now(),0,'manual',null);
  perform bt_notify.wake('drain');return to_jsonb(true);
 elsif op in ('contact','time','meeting','edit') then
  insert into bt_notify.contact(booking) values(b) on conflict do nothing;
  select * into c from bt_notify.contact where booking=b for update;
  if op='edit' then
   if (p->>'rev')::int is distinct from c.rev then raise exception 'stale';end if;
   c.contacted:=case when (p->>'contact')::boolean then coalesce(c.contacted,now()) end;
   c.memo:=nullif(trim(p->>'memo'),''); c.meeting:=nullif(trim(p->>'meeting'),'');v:=nullif(p->>'time','');
  elsif op='contact' then c.contacted:=coalesce(c.contacted,now());
  elsif op='meeting' then
   if coalesce(length(v),0)<2 or length(v)>200 then raise exception 'invalid';end if;c.meeting:=v;
  end if;
  if op in ('time','edit') then
   if (op='time' and v is null) or v!~'^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'invalid';end if;
   c.pickup_time:=v::time;
  end if;
  update bt_notify.contact set contacted=c.contacted,pickup_time=c.pickup_time,meeting=c.meeting,memo=c.memo,rev=rev+1 where booking=b;return to_jsonb(true);
 end if;raise exception 'invalid';
end $$;
-- The original BEFORE trigger still creates private tracking keys.
-- Solely for new inserts, suppress the old single-use notice ticket.
create function bt_notify.route_new() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (select active from bt_notify.config) then
  new.notice_lang:=coalesce(substring(new.notes from '^Idioma: (es|en|fr|pt|it|de)($|[[:space:]])'),'es');
  new.notice_id:=null;
  new.email_notice:='queued';
  new.owner_wa_notice:=null;
  new.whatsapp_notice:=case when new.whatsapp_opt_in_at is not null then 'unconfigured' else 'declined' end;
 end if;
 return new;
exception when others then return new;
end $$;
revoke all on function bt_notify.route_new() from public,anon,authenticated;
create trigger bt_notify_new before insert on public.beditour_reservations for each row execute function bt_notify.route_new();
create trigger bt_notify_enqueue after insert on public.beditour_reservations for each row execute function bt_notify.on_insert();
update bt_notify.config set started=now(),active=true;
select cron.schedule('bt-notify-recovery','* * * * *','select bt_notify.recover()');
drop function if exists bt_notify.bot_wake(text);
notify pgrst,'reload schema';