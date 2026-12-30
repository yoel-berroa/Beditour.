-- Pagos devueltos desde PayPal: se anotan aparte (el pago original no se reescribe), se avisa por Telegram
-- y los totales del bot descuentan lo devuelto. Usa el Cron existente.
create table bt_notify.refunds(
 capture text primary key check(length(capture)<=40), booking uuid not null references public.beditour_reservations(id) on delete cascade,
 state text not null default 'none' check(state in ('none','partial','full')), amount numeric not null default 0 check(amount>=0),
 checked timestamptz not null default now(), told text);
alter table bt_notify.refunds enable row level security;
revoke all on bt_notify.refunds from public,anon,authenticated;

create view bt_notify.captures with (security_invoker=true) as
 select r.id booking,r.paypal_capture_id capture,r.paypal_order_id order_id,r.paypal_received_usd paid,r.paypal_received_at at
  from public.beditour_reservations r where r.paypal_capture_id is not null
 union all
 select s.booking,s.paypal_capture_id,s.paypal_order_id,s.paypal_received_usd,s.paypal_received_at
  from public.beditour_balances s where s.paypal_capture_id is not null;

-- Cada cobro de los últimos 180 días se mira cada 6 horas, hasta que esté devuelto por completo.
create function bt_notify.refunds_due() returns table(capture text,order_id text)
language sql stable security definer set search_path to '' as $f$
 select c.capture,c.order_id from bt_notify.captures c left join bt_notify.refunds k on k.capture=c.capture
 where c.at>now()-interval '180 days' and (k.capture is null or (k.state<>'full' and k.checked<now()-interval '6 hours'))
 order by k.checked nulls first limit 10;
$f$;
revoke all on function bt_notify.refunds_due() from public,anon,authenticated;

create function public.bt_notify_refund(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare c record; k bt_notify.refunds; mark text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'op'='list' then return (select coalesce(jsonb_agg(jsonb_build_object('capture',capture,'order',order_id)),'[]') from bt_notify.refunds_due());
 elsif p->>'op'='release' then update bt_notify.refunds set told=null,checked=now()-interval '6 hours' where capture=p->>'capture';return 'true'::jsonb;
 elsif p->>'op'='card' then
  return (select jsonb_build_object('state',case when sum(x.amount)>=sum(v.paid) or bool_and(x.state='full') then 'full' else 'partial' end,'amount',sum(x.amount),'paid',sum(v.paid))
   from bt_notify.refunds x join bt_notify.captures v on v.capture=x.capture join public.beditour_reservations r on r.id=x.booking
   where r.reference=p->>'ref' and x.state<>'none' having count(*)>0);
 elsif p->>'op'='save' then
  select * into c from bt_notify.captures where capture=p->>'capture' limit 1;
  if not found then return null;end if;
  insert into bt_notify.refunds(capture,booking) values(c.capture,c.booking) on conflict do nothing;
  select * into k from bt_notify.refunds where capture=c.capture for update;
  mark:=(p->>'state')||':'||(p->>'amount');
  update bt_notify.refunds set state=p->>'state',amount=(p->>'amount')::numeric,checked=now(),
   told=case when p->>'state'='none' then told else mark end where capture=c.capture;
  if p->>'state'='none' or k.told is not distinct from mark then return null;end if;
  return (select jsonb_build_object('state',p->>'state','amount',(p->>'amount')::numeric,'paid',c.paid,'reference',r.reference,'customer',r.customer_name,
   'tour',r.excursion,'date',r.excursion_date,'cancelled',r.reservation_status='cancelled') from public.beditour_reservations r where r.id=c.booking);
 end if;
 return null;
end $f$;
revoke all on function public.bt_notify_refund(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_refund(jsonb) to service_role;

do $migration$
declare f text; v text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''refunds''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 begin
  if exists(select from bt_notify.refunds_due()) and not exists(select from bt_notify.calls where kind='refunds' and made>now()-interval '30 minutes') then perform bt_notify.wake('refunds');end if;
 exception when others then raise warning 'reembolso: %',sqlerrm;end;$x$);
 -- Lo recibido en las listas y ventas del bot descuenta lo devuelto.
 v:=rtrim(pg_get_viewdef('bt_notify.orders'::regclass,true),';');
 if position('END AS received' in v)=0 then raise exception 'orders changed; inspect before modifying';end if;
 v:=replace(v,'END AS received','END - coalesce((select round(sum(x.amount)) from bt_notify.refunds x where x.booking=r.id),0)::integer AS received');
 execute 'create or replace view bt_notify.orders with (security_invoker=true) as '||v;
end $migration$;
