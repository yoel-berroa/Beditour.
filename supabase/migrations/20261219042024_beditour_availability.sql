-- Reservation policy. Keep the existing pricing, departure, capacity and PayPal receipt constraints.
create table beditour_private.cutoffs (
 tour text primary key, closing time not null check (closing < time '24:00' and extract(second from closing)=0)
);
insert into beditour_private.cutoffs values
 ('Isla Saona','23:59'),('Isla Catalina','23:59'),('Santo Domingo','23:59'),('Samaná','22:00'),
 ('Buggy','23:59'),('Lancha privada','22:00'),('Barco privado','22:00');
create table beditour_private.blocks (
 tour text references beditour_private.cutoffs, day date, primary key(tour,day)
);
create table beditour_private.vessels (
 code text primary key check(code ~ '^[A-Z0-9]{1,40}$'),
 tour text not null check(tour in ('Lancha privada','Barco privado')),
 unique(code,tour)
);
create table beditour_private.last_minutes (
 token uuid primary key default gen_random_uuid(), tour text not null references beditour_private.cutoffs,
 day date not null, expires timestamptz not null, redeemed boolean not null default false
);
alter table beditour_private.cutoffs enable row level security;
alter table beditour_private.blocks enable row level security;
alter table beditour_private.last_minutes enable row level security;
alter table beditour_private.vessels enable row level security;
revoke all on beditour_private.cutoffs,beditour_private.blocks,beditour_private.last_minutes,beditour_private.vessels from public,anon,authenticated;
grant usage on schema beditour_private to service_role;
grant select on beditour_private.cutoffs,beditour_private.blocks,beditour_private.last_minutes to service_role;

alter table public.beditour_reservations
 add column availability text,
 add column proposed_date date,
 add column vessel text,
 add column late_token uuid references beditour_private.last_minutes(token),
 add column late boolean not null default false,
 add foreign key(vessel,excursion) references beditour_private.vessels(code,tour),
 add constraint beditour_private_lifecycle check (
  case when excursion in ('Lancha privada','Barco privado') then
   payment_method='online' and availability is not null and
   (proposed_date is not null)=(availability='proposed') and
   (case when availability in ('requested','proposed','rejected') then
     reservation_status=case when availability='rejected' then 'cancelled' else 'pending' end
     and paypal_link is null and paypal_state is null and vessel is null and payment_status='pending'
    when availability='approved' then vessel is not null and reservation_status='pending'
     and paypal_link is not null and payment_status='pending' and paypal_state is distinct from 'paid'
    when availability='secured' then vessel is not null and reservation_status in ('confirmed','completed')
     and paypal_state is not distinct from 'paid' and paypal_capture_id is not null
    else false end)
  else availability is null and vessel is null and proposed_date is null end
 );
create unique index beditour_occupied_vessel on public.beditour_reservations(vessel,excursion_date)
 where availability in ('approved','secured');
create unique index beditour_redeemed on public.beditour_reservations(late_token) where late_token is not null;
grant select(availability,proposed_date,vessel,late) on public.beditour_reservations to authenticated;

create function beditour_private.reason(t text,d date,rd timestamp,exceptional boolean default false)
returns text language plpgsql stable set search_path='' as $$
declare cutoff time;
begin
 select closing into strict cutoff from beditour_private.cutoffs where tour=t;
 if d is null or d<rd::date then return 'past'; end if;
 if t not in ('Lancha privada','Barco privado') and
   (to_char(d,'MM-DD') in ('12-25','01-01') or (t='Isla Catalina' and extract(isodow from d)>5)
    or (t='Samaná' and extract(isodow from d)=7)) then return 'schedule'; end if;
 if exists(select from beditour_private.blocks where tour=t and day=d) then return 'blocked'; end if;
 if not coalesce(exceptional,false) and rd >= (d-1)+cutoff then return 'cutoff'; end if;
 return null;
end $$;
revoke all on function beditour_private.reason from public,anon,authenticated;
grant execute on function beditour_private.reason to service_role;

-- A single server clock for the calendar and the preflight check, including one-use invitations.
create function public.beditour_window(p_tour text,p_date date default null,p_token uuid default null)
returns jsonb language plpgsql set search_path='' as $$
declare rd timestamp:=clock_timestamp() at time zone 'America/Santo_Domingo'; special date; exp timestamptz; closing_time time;
begin
 select closing into strict closing_time from beditour_private.cutoffs where tour=p_tour;
 select day,expires into special,exp from beditour_private.last_minutes
 where token=p_token and tour=p_tour and expires>clock_timestamp() and not redeemed and day>=rd::date;
 return jsonb_build_object('clock',rd,'cutoff',to_char(closing_time,'HH24:MI'),'special',special,'expires',exp,
 'reason',case when p_date is not null then beditour_private.reason(p_tour,p_date,rd,p_date=special) end,
 'blocked',coalesce((select jsonb_agg(day) from beditour_private.blocks where tour=p_tour and day>=rd::date),'[]'::jsonb));
end $$;
revoke all on function public.beditour_window from public,anon,authenticated;
grant execute on function public.beditour_window to service_role;

-- Trigger-only. Admin sessions hold no privileges on payment evidence, dates, links or vessel assignments.
create function beditour_private.booking_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare boat boolean:=new.excursion in ('Lancha privada','Barco privado'); verify_day boolean; rd timestamp;
begin
 if tg_op='INSERT' then
   new.late:=false;
   if new.late_token is not null then
    update beditour_private.last_minutes set redeemed=true where token=new.late_token and tour=new.excursion
     and day=new.excursion_date and expires>clock_timestamp() and not redeemed;
    if not found then raise exception 'BEDITOUR_INVALID_INVITATION'; end if;
    new.late:=true;
   end if;
   if new.payment_status<>'pending' or new.paypal_state is not null then raise exception 'BEDITOUR_INVALID_INITIAL_STATE'; end if;
   if boat then
     new.payment_method:='online'; new.paypal_link:=null; new.reservation_status:='pending'; new.availability:='requested';
   else new.reservation_status:='confirmed'; end if;
   verify_day:=true;
 else
   if new.excursion<>old.excursion or new.late_token is distinct from old.late_token then raise exception 'BEDITOUR_IMMUTABLE'; end if;
   if boat then
    if new.availability is distinct from old.availability and not (
      (old.availability in ('requested','proposed') and new.availability in ('approved','rejected','proposed'))
      or (old.availability='approved' and new.availability in ('secured','rejected'))) then raise exception 'BEDITOUR_INVALID_TRANSITION'; end if;
    if old.availability in ('approved','secured') and old.paypal_state in ('pending','review','capturing','paid')
      and new.availability='rejected' then raise exception 'BEDITOUR_CHECK_PAYPAL_FIRST'; end if;
    if old.availability='secured' and (new.vessel is distinct from old.vessel or new.excursion_date<>old.excursion_date)
      then raise exception 'BEDITOUR_IMMUTABLE'; end if;
   end if;
   verify_day:=new.reservation_status<>'cancelled' and
    (new.excursion_date<>old.excursion_date or old.reservation_status='cancelled' or
     (boat and new.availability='approved' and old.availability is distinct from 'approved') or
     (new.paypal_state in ('creating','created','capturing') and new.paypal_state is distinct from old.paypal_state));
 end if;
 if verify_day then
   perform 1 from beditour_private.cutoffs where tour=new.excursion for share;
   rd:=clock_timestamp() at time zone 'America/Santo_Domingo';
   if beditour_private.reason(new.excursion,new.excursion_date,rd,new.late) is not null then raise exception 'BEDITOUR_CLOSED'; end if;
 end if;
 return new;
end $$;
revoke all on function beditour_private.booking_guard from public,anon,authenticated;
create trigger beditour_booking_window before insert or update on public.beditour_reservations
 for each row execute function beditour_private.booking_guard();

create function beditour_private.manage(cmd jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a text:=cmd->>'action'; t text:=cmd->>'tour'; d date:=(cmd->>'date')::date;
 rd timestamp; r public.beditour_reservations%rowtype; u text; inv uuid; expiry timestamptz; why text;
begin
 if not beditour_private.is_admin() then raise insufficient_privilege; end if;
 if a='read' then
   return jsonb_build_object('hours',(select jsonb_object_agg(tour,to_char(closing,'HH24:MI')) from beditour_private.cutoffs),
    'blocks',coalesce((select jsonb_agg(jsonb_build_object('tour',tour,'date',day) order by day) from beditour_private.blocks
                       where day>=(clock_timestamp() at time zone 'America/Santo_Domingo')::date),'[]'::jsonb),
    'vessels',coalesce((select jsonb_agg(jsonb_build_object('tour',tour,'code',code) order by code) from beditour_private.vessels),'[]'::jsonb));
 end if;
 if a in ('approve','reject','propose') then
   select * into strict r from public.beditour_reservations where id=(cmd->>'id')::uuid for update;
   if r.availability is null or r.availability not in ('requested','proposed','approved')
     or (r.availability='approved' and a<>'reject') or r.updated_at is distinct from (cmd->>'version')::timestamptz
    then raise exception 'BEDITOUR_STALE'; end if;
   t:=r.excursion;
   if a='reject' then
    if r.paypal_state in ('capturing','pending','review','paid') then raise exception 'BEDITOUR_CHECK_PAYPAL_FIRST'; end if;
    update public.beditour_reservations set availability='rejected',reservation_status='cancelled',proposed_date=null,
      vessel=null,paypal_link=null,paypal_attempt=null,paypal_order_id=null,paypal_state=null where id=r.id;
    return '{"ok":true}'::jsonb;
   end if;
 end if;
 perform 1 from beditour_private.cutoffs where tour=t for update;
 if not found then raise exception 'BEDITOUR_INVALID_TOUR'; end if;
 rd:=clock_timestamp() at time zone 'America/Santo_Domingo';
 if a='cutoff' and (cmd->>'time') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
   update beditour_private.cutoffs set closing=(cmd->>'time')::time where tour=t;
 elsif a='block' and d>=rd::date then
   insert into beditour_private.blocks values(t,d) on conflict do nothing;
   delete from beditour_private.last_minutes where tour=t and day=d and not redeemed;
 elsif a='reopen' and d>=rd::date then
   delete from beditour_private.blocks where tour=t and day=d;
 elsif a='invite' then
   if beditour_private.reason(t,d,rd) is distinct from 'cutoff' then raise exception 'BEDITOUR_NOT_LATE'; end if;
   expiry:=least(clock_timestamp()+interval '1 hour',((d+1)::timestamp at time zone 'America/Santo_Domingo'));
   insert into beditour_private.last_minutes(tour,day,expires) values(t,d,expiry) returning token into inv;
   return jsonb_build_object('token',inv,'expires',expiry);
 elsif a='propose' then
   if d=r.excursion_date or beditour_private.reason(t,d,rd) is not null then raise exception 'BEDITOUR_CLOSED'; end if;
   update public.beditour_reservations set availability='proposed', proposed_date=d where id=r.id;
 elsif a='approve' then
   if d is distinct from coalesce(r.proposed_date,r.excursion_date) then raise exception 'BEDITOUR_STALE'; end if;
   why:=beditour_private.reason(t,d,rd,r.late and d=r.excursion_date);
   if why is not null and not (why='cutoff' and coalesce((cmd->>'late')::boolean,false)) then raise exception 'BEDITOUR_CLOSED'; end if;
   u:=regexp_replace(upper(cmd->>'vessel'),'[ ._-]','','g');
   if u is null or u !~ '^[A-Z0-9]{1,40}$' then raise exception 'BEDITOUR_VESSEL_REQUIRED'; end if;
   insert into beditour_private.vessels(code,tour) values(u,t) on conflict do nothing;
   if not exists(select from beditour_private.vessels where code=u and tour=t) then raise exception 'BEDITOUR_VESSEL_TYPE'; end if;
   update public.beditour_reservations set availability='approved',vessel=u,excursion_date=d,proposed_date=null,
    late=(r.late and d=r.excursion_date) or coalesce(why='cutoff',false),paypal_link=gen_random_uuid() where id=r.id;
 else raise exception 'BEDITOUR_INVALID_ACTION'; end if;
 return '{"ok":true}'::jsonb;
end $$;
revoke all on function beditour_private.manage from public,anon,authenticated;
grant execute on function beditour_private.manage to authenticated;
create function public.beditour_manage(cmd jsonb) returns jsonb language sql security invoker set search_path=''
 as $$ select beditour_private.manage(cmd) $$;
revoke all on function public.beditour_manage from public,anon,authenticated;
grant execute on function public.beditour_manage to authenticated;

-- Payment links are bearer credentials. Only the payment service may check the window using them.
create function public.beditour_payable(p_link uuid) returns boolean language sql security invoker set search_path='' as $$
 select exists(select from public.beditour_reservations r where paypal_link=p_link and payment_method='online' and
  ((availability is null and reservation_status='confirmed') or (availability='approved' and reservation_status='pending'))
  and payment_status='pending' and paypal_received_usd is null and
  beditour_private.reason(excursion,excursion_date,clock_timestamp() at time zone 'America/Santo_Domingo',late) is null)
$$;
revoke all on function public.beditour_payable from public,anon,authenticated;
grant execute on function public.beditour_payable to service_role;

-- A private tracking link never doubles as a checkout key.
alter table public.beditour_reservations add column tracking_key uuid unique,
 add column notice_id uuid, add column owner_wa_notice text;
grant select(owner_wa_notice) on public.beditour_reservations to authenticated;
create function public.beditour_track(p_token uuid) returns jsonb language sql security invoker set search_path='' as $$
 select jsonb_build_object('availability',availability,'reference',reference,'date',excursion_date,
  'proposal',proposed_date,'received',paypal_received_usd,'link',case when availability='approved' then paypal_link end)
 from public.beditour_reservations where tracking_key=p_token and availability is not null
$$;
revoke all on function public.beditour_track from public,anon,authenticated;
grant execute on function public.beditour_track to service_role;

-- Dispatch only after commit. The notification worker receives a short-lived, single-use ticket, no contact data.
create extension if not exists pg_net with schema extensions;
create table beditour_private.notifications(
 id uuid primary key, booking uuid not null references public.beditour_reservations(id) on delete cascade,
 event text not null, created_at timestamptz not null default clock_timestamp(),
 claimed_at timestamptz, email_state text not null, wa_state text not null
);
create index beditour_notice_booking on beditour_private.notifications(booking);
alter table beditour_private.notifications enable row level security;
revoke all on beditour_private.notifications from public,anon,authenticated;
grant select,update on beditour_private.notifications to service_role;
grant select(email) on beditour_private.admin_emails to service_role;

create function beditour_private.prepare_notice() returns trigger language plpgsql set search_path='' as $$
begin
 if new.availability is not null and (tg_op='INSERT' or new.availability is distinct from old.availability
    or new.proposed_date is distinct from old.proposed_date) then
   if tg_op='INSERT' then new.tracking_key:=gen_random_uuid(); end if;
   new.notice_id:=gen_random_uuid();
   new.email_notice:='queued';
   if new.availability='requested' then new.owner_wa_notice:='queued'; end if;
   new.whatsapp_notice:=case when new.whatsapp_opt_in_at is null then 'declined' else 'queued' end;
 end if;
 return new;
end $$;
revoke all on function beditour_private.prepare_notice from public,anon,authenticated;
create trigger beditour_prepare_notice before insert or update on public.beditour_reservations
 for each row execute function beditour_private.prepare_notice();

create function beditour_private.dispatch_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.notice_id is null or (tg_op='UPDATE' and new.notice_id is not distinct from old.notice_id) then return new; end if;
 insert into beditour_private.notifications(id,booking,event,email_state,wa_state)
 values(new.notice_id,new.id,new.availability,'queued',case when new.availability='requested' then 'queued' else new.whatsapp_notice end);
 begin
  perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/booking-notices',
   headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY'),
   body:=jsonb_build_object('ticket',new.notice_id),timeout_milliseconds:=25000);
 exception when others then
   update beditour_private.notifications set email_state='failed',wa_state='failed' where id=new.notice_id;
   update public.beditour_reservations set email_notice='failed',whatsapp_notice=case when whatsapp_notice='queued' then 'failed' else whatsapp_notice end where id=new.id;
 end;
 return new;
end $$;
revoke all on function beditour_private.dispatch_notice from public,anon,authenticated;
create trigger beditour_dispatch_notice after insert or update on public.beditour_reservations
 for each row execute function beditour_private.dispatch_notice();

create function public.beditour_notice_take(p_ticket uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare ev text; r public.beditour_reservations%rowtype; owner_email text;
begin
 update beditour_private.notifications set claimed_at=clock_timestamp()
 where id=p_ticket and claimed_at is null and created_at>clock_timestamp()-interval '5 minutes' returning event into ev;
 if not found then return null; end if;
 select * into r from public.beditour_reservations where notice_id=p_ticket and availability=ev;
 if not found then return null; end if;
 if ev='requested' then select email into strict owner_email from beditour_private.admin_emails; end if;
 return jsonb_build_object('event',ev,'email',coalesce(owner_email,r.email),
  'whatsapp',case when ev<>'requested' and r.whatsapp_opt_in_at is not null then r.whatsapp end,
  'tour',r.excursion,'date',coalesce(r.proposed_date,r.excursion_date),'reference',r.reference,
  'deposit',r.total_usd*2/5,'link',case when ev='approved' then r.paypal_link end);
end $$;
create function public.beditour_notice_finish(p_ticket uuid,p_email text,p_wa text) returns void language plpgsql security invoker set search_path='' as $$
begin
 update beditour_private.notifications set email_state=p_email,wa_state=p_wa
 where id=p_ticket and claimed_at is not null and email_state='queued';
 if found then
  update public.beditour_reservations set email_notice=p_email,
   owner_wa_notice=case when availability='requested' then p_wa else owner_wa_notice end,
   whatsapp_notice=case when whatsapp_opt_in_at is null then 'declined' else p_wa end where notice_id=p_ticket;
 end if;
end $$;
revoke all on function public.beditour_notice_take,public.beditour_notice_finish from public,anon,authenticated;
grant execute on function public.beditour_notice_take,public.beditour_notice_finish to service_role;
notify pgrst,'reload schema';
