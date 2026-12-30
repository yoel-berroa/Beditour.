-- Saldo del 60 % de una privada: una parte en efectivo y otra en línea.
-- El pago en línea va primero; la reserva queda pagada al confirmar además el efectivo.
alter table public.beditour_balances add column cash_part integer;
do $m$
declare c record; f record; def text; old text;
begin
 for c in select conname,pg_get_constraintdef(oid) d from pg_constraint where conrelid='public.beditour_balances'::regclass and contype='c' loop
  if c.d like '%method = ANY%' and c.d not like '%checkout%' or c.d like '%paypal_received_usd = amount%' or c.d like '%cash_at IS NULL%' then
   execute format('alter table public.beditour_balances drop constraint %I',c.conname);
  end if;
 end loop;
 alter table public.beditour_balances
  add constraint beditour_balances_method_check check (method in ('cash','card','paypal','mixed')),
  add constraint beditour_balances_cash_part_check check ((method is not distinct from 'mixed')=(cash_part is not null) and (cash_part is null or cash_part>0 and cash_part<amount)),
  add constraint beditour_balances_received_check check (paypal_received_usd is null or paypal_received_usd=amount-coalesce(cash_part,0) and paypal_capture_id is not null and paypal_received_at is not null),
  add constraint beditour_balances_cash_check check (cash_at is null or paypal_state is null or paypal_state in ('creating','created') or cash_part is not null and paypal_state='paid');

 -- Cambios puntuales en funciones publicadas; si el texto no está, no se aplica nada.
 for f in select * from (values
  ('beditour_private.manage_core(jsonb)',$a$paypal_state in ('capturing','pending','review','paid') for update;$a$,$b$(paypal_state in ('capturing','pending','review') or paypal_state='paid' and cash_part is null) for update;$b$),
  ('beditour_private.manage_core(jsonb)',$a$set cash_at=now(),method='cash' where$a$,$b$set cash_at=now(),method=case when paypal_state='paid' then method else 'cash' end,cash_part=case when paypal_state='paid' then cash_part end where$b$),
  ('bt_notify.balance_paid()',$a$ update public.beditour_reservations set payment_status='paid'$a$,$b$ if new.cash_part is not null and (new.cash_at is null or new.paypal_state is distinct from 'paid') then
  begin perform bt_notify.balance_job(new.booking,'balance_part',array['telegram'],301); exception when others then null; end;
  return new;
 end if;
 update public.beditour_reservations set payment_status='paid'$b$),
  ('bt_notify.balance_job(uuid,text,text[],integer)',$a$'amount',s.amount,'choice',s.method,$a$,$b$'amount',s.amount,'cash',s.cash_part,'choice',s.method,$b$),
  ('bt_notify.receipt_balance(uuid)',$a$'method',case when s.cash_at$a$,$b$'method',case when s.cash_part is not null then 'mixed' when s.cash_at$b$),
  ('bt_notify.receipt_balance(uuid)',$a$'capture',case when s.cash_at is null then$a$,$b$'capture',case when s.cash_at is null or s.cash_part is not null then$b$),
  ('public.bt_notify_private(jsonb)',$a$'amount',b.amount,'method',b.method,$a$,$b$'amount',b.amount,'method',b.method,'cash_part',b.cash_part,$b$),
  ('bt_notify.approved_due()',$a$s.amount::int$a$,$b$(s.amount-coalesce(s.cash_part,0))::int$b$),
  ('public.bt_notify_driver(jsonb)',$a$ how:=case when cash$a$,$b$ if r.payment_status<>'paid' and s.paypal_state='paid' then got:=got+s.paypal_received_usd;end if;
 how:=case when cash$b$),
  ('public.bt_notify_driver(jsonb)',$a$when 'card' then 'con tarjeta' else 'por PayPal' end$a$,$b$when 'card' then 'con tarjeta' when 'mixed' then case when s.paypal_state='paid' then 'en efectivo' else 'parte en efectivo y parte en línea' end else 'por PayPal' end$b$)
 ) v(fn,a,b) loop
  def:=pg_get_functiondef(f.fn::regprocedure);
  if position(f.a in def)=0 then raise exception 'No coincide % · %',f.fn,f.a; end if;
  execute replace(def,f.a,f.b);
 end loop;
end $m$;

drop function public.beditour_balance(uuid,text);
-- p_link: enlace de la reserva o el del saldo (el del botón «Pagar el resto»).
create function public.beditour_balance(p_link uuid,p_method text default null,p_cash integer default null) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare s public.beditour_balances; part integer;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 select b.* into s from public.beditour_balances b join public.beditour_reservations r on r.id=b.booking where r.paypal_link=p_link or b.link=p_link for update of b;
 if not found then return null; end if;
 if p_method is not null then
  if p_method not in ('cash','card','paypal','mixed') or not public.beditour_balance_open(s.booking) or s.choices>=12 or s.paypal_state in ('capturing','pending','review')
   or p_method='mixed' and (p_cash is null or p_cash<1 or p_cash>=s.amount) then return jsonb_build_object('error',true); end if;
  part:=case when p_method='mixed' then p_cash end;
  if s.method is distinct from p_method or s.cash_part is distinct from part then
   -- Si cambia el importe en línea, la orden abierta deja de servir.
   update public.beditour_balances set method=p_method,cash_part=part,choices=choices+1,
    paypal_state=case when cash_part is distinct from part then null else paypal_state end,
    paypal_order_id=case when cash_part is distinct from part then null else paypal_order_id end,
    paypal_attempt=case when cash_part is distinct from part then null else paypal_attempt end,
    paypal_checkout_method=case when cash_part is distinct from part then null else paypal_checkout_method end
    where booking=s.booking returning * into s;
   perform bt_notify.balance_job(s.booking,'balance_choice',array['telegram'],100+s.choices);
  end if;
 end if;
 return jsonb_build_object('link',s.link,'amount',s.amount,'method',s.method,'cash',s.cash_part,'paid',s.paypal_state is not distinct from 'paid',
  'open',public.beditour_balance_open(s.booking) and coalesce(s.paypal_state,'') not in ('capturing','pending','review'));
end $f$;
revoke all on function public.beditour_balance(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.beditour_balance(uuid,text,integer) to service_role;
