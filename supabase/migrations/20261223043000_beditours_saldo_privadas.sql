-- Saldo del 60 % de las privadas: el cliente elige cómo lo pagará; el titular confirma el efectivo o envía el enlace.
create table public.beditour_balances(
 booking uuid primary key references public.beditour_reservations(id) on delete cascade,
 link uuid not null unique default gen_random_uuid(),
 amount integer not null check(amount>0),
 method text check(method in ('cash','card','paypal')), choices smallint not null default 0, sends smallint not null default 0,
 paypal_order_id text unique, paypal_attempt uuid unique, paypal_state text check(paypal_state in ('creating','created','capturing','pending','paid','review')),
 paypal_checkout_method text check(paypal_checkout_method in ('card','paypal')), paypal_capture_id text unique, paypal_received_usd integer, paypal_received_at timestamptz,
 cash_at timestamptz, created_at timestamptz not null default now(),
 check((paypal_state is not distinct from 'paid')=(paypal_received_usd is not null)),
 check(paypal_received_usd is null or (paypal_received_usd=amount and paypal_capture_id is not null and paypal_received_at is not null)),
 check(cash_at is null or paypal_state is null or paypal_state in ('creating','created')));
alter table public.beditour_balances enable row level security;
revoke all on public.beditour_balances from public, anon, authenticated;
grant select,update on public.beditour_balances to service_role;

create function bt_notify.balance_job(b uuid,kind text,channels text[],rev int) returns void language plpgsql security definer set search_path to '' as $f$
begin
 insert into bt_notify.jobs(booking,channel,revision,payload)
 select r.id,c,rev,jsonb_build_object('kind',kind,'reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'pickup',r.pickup,'phone',r.whatsapp,'email',r.email,
  'lang',r.notice_lang,'consent',r.whatsapp_opt_in_at is not null,'total',r.total_usd,'amount',s.amount,'choice',s.method,'vessel',r.vessel,'link',case when kind='balance_link' then s.link end)
 from public.beditour_reservations r join public.beditour_balances s on s.booking=r.id, unnest(channels) c where r.id=b on conflict do nothing;
 begin perform bt_notify.wake('drain'); exception when others then null; end;
end $f$;
revoke all on function bt_notify.balance_job(uuid,text,text[],int) from public, anon, authenticated;

-- Al entrar el anticipo se crea el saldo y se avisa al titular.
create or replace function bt_notify.private_paid() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
 insert into public.beditour_balances(booking,amount) values(new.id,new.total_usd-new.paypal_received_usd) on conflict do nothing;
 begin
  insert into bt_notify.jobs(booking,channel,revision) values(new.id,'telegram',1) on conflict do nothing;
  perform bt_notify.wake('drain');
 exception when others then null; end;
 return new;
end $f$;

-- Saldo cobrado (efectivo o PayPal): la reserva pasa a pagada y salen los avisos.
create function bt_notify.balance_paid() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
 update public.beditour_reservations set payment_status='paid' where id=new.booking and payment_status='pending';
 begin perform bt_notify.balance_job(new.booking,'balance_paid',case when new.cash_at is null then array['telegram','client'] else array['client'] end,300); exception when others then null; end;
 return new;
end $f$;
revoke all on function bt_notify.balance_paid() from public, anon, authenticated;
create trigger bt_balance_paid after update on public.beditour_balances for each row
 when ((new.cash_at is not null and old.cash_at is null) or (new.paypal_state='paid' and old.paypal_state is distinct from 'paid')) execute function bt_notify.balance_paid();

create function public.beditour_balance_open(b uuid) returns boolean language sql stable set search_path to '' as $f$
 select exists(select from public.beditour_reservations r join public.beditour_balances s on s.booking=r.id where r.id=b and r.availability='secured' and r.reservation_status='confirmed'
  and r.payment_status='pending' and s.cash_at is null and s.paypal_received_usd is null and r.excursion_date>=(clock_timestamp() at time zone 'America/Santo_Domingo')::date)
$f$;
revoke all on function public.beditour_balance_open(uuid) from public, anon, authenticated;
grant execute on function public.beditour_balance_open(uuid) to service_role;

-- Estado y elección del cliente, con su enlace privado del anticipo.
create function public.beditour_balance(p_link uuid,p_method text default null) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s public.beditour_balances;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 select b.* into s from public.beditour_balances b join public.beditour_reservations r on r.id=b.booking where r.paypal_link=p_link for update of b;
 if not found then return null; end if;
 if p_method is not null then
  if p_method not in ('cash','card','paypal') or not public.beditour_balance_open(s.booking) or s.choices>=12 or s.paypal_state in ('capturing','pending','review') then return jsonb_build_object('error',true); end if;
  if s.method is distinct from p_method then
   update public.beditour_balances set method=p_method,choices=choices+1 where booking=s.booking returning * into s;
   perform bt_notify.balance_job(s.booking,'balance_choice',array['telegram'],100+s.choices);
  end if;
 end if;
 return jsonb_build_object('amount',s.amount,'method',s.method,'open',public.beditour_balance_open(s.booking) and coalesce(s.paypal_state,'') not in ('capturing','pending','review'));
end $f$;
revoke all on function public.beditour_balance(uuid,text) from public, anon, authenticated;
grant execute on function public.beditour_balance(uuid,text) to service_role;

alter table bt_notify.private_intents drop constraint private_intents_action_check;
alter table bt_notify.private_intents add constraint private_intents_action_check check(action in ('approve','reject','propose','assign','cash'));
do $do$
declare s text; a text;
begin
 s:=pg_get_functiondef('public.beditour_payable(uuid)'::regprocedure);
 a:=' select exists('; if position(a in s)=0 then raise exception 'pagable'; end if;
 s:=overlay(s placing ' select exists(select from public.beditour_balances b where b.link=p_link and public.beditour_balance_open(b.booking)) or exists(' from position(a in s) for length(a));
 execute s;

 s:=pg_get_functiondef('beditour_private.manage_core(jsonb)'::regprocedure);
 a:=' if a=''assign'' then'; if position(a in s)=0 then raise exception 'gestión'; end if;
 s:=replace(s,a,' if a=''cash'' then
   select * into strict r from public.beditour_reservations where id=(cmd->>''id'')::uuid for update;
   if r.updated_at is distinct from (cmd->>''version'')::timestamptz or r.availability is distinct from ''secured'' or r.reservation_status<>''confirmed'' or r.payment_status<>''pending'' then raise exception ''BEDITOUR_STALE''; end if;
   perform 1 from public.beditour_balances where booking=r.id and paypal_state in (''capturing'',''pending'',''review'',''paid'') for update;
   if found then raise exception ''BEDITOUR_CHECK_PAYPAL_FIRST''; end if;
   update public.beditour_balances set cash_at=now(),method=''cash'' where booking=r.id and cash_at is null;
   if not found then raise exception ''BEDITOUR_STALE''; end if;
   return ''{"ok":true}''::jsonb;
 end if;
'||a);
 execute s;

 s:=pg_get_functiondef('public.bt_notify_private(jsonb)'::regprocedure);
 a:='   elsif act=''reject'' then'; if position(a in s)=0 then raise exception 'bot 1'; end if;
 s:=replace(s,a,'   elsif act=''cash'' then
    if r.availability is distinct from ''secured'' or r.reservation_status<>''confirmed'' or r.payment_status<>''pending'' then return jsonb_build_object(''error'',''BEDITOUR_STALE'',''ref'',r.reference); end if;
'||a);
 a:='  elsif op<>''read'' then return'; if position(a in s)=0 then raise exception 'bot 2'; end if;
 s:=replace(s,a,'  elsif op=''balance_link'' then
   if not public.beditour_balance_open(r.id) then return jsonb_build_object(''error'',''BALANCE_CLOSED'',''ref'',r.reference); end if;
   update public.beditour_balances set sends=sends+1 where booking=r.id and sends<20;
   if found then perform bt_notify.balance_job(r.id,''balance_link'',array[''client''],200+(select sends from public.beditour_balances where booking=r.id)); end if;
'||a);
 a:='''policy'',r.policy_accepted_at is not null,'; if position(a in s)=0 then raise exception 'bot 3'; end if;
 s:=replace(s,a,a||'''paid'',r.payment_status=''paid'',''balance'',(select jsonb_build_object(''amount'',b.amount,''method'',b.method,''state'',b.paypal_state,''cash'',b.cash_at is not null,''open'',public.beditour_balance_open(r.id),''link'',b.link) from public.beditour_balances b where b.booking=r.id),');
 a:='total_usd total,vessel,instant
'; if position(a in s)=0 then raise exception 'bot 4'; end if;
 s:=replace(s,a,'total_usd total,vessel,instant,payment_status=''paid'' paid
');
 execute s;

 s:=pg_get_functiondef('public.beditour_notice_take(uuid)'::regprocedure);
 a:='''link'',case when ev=''approved'' then'; if position(a in s)=0 then raise exception 'aviso'; end if;
 s:=replace(s,a,'''link'',case when ev in (''approved'',''secured'') then');
 execute s;
end $do$;
