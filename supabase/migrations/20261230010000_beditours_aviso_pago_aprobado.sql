-- Pago aprobado en PayPal y sin terminar: se revisa con el Cron existente y se avisa una vez por Telegram.
create table bt_notify.approved_orders(
 id text primary key check(length(id)<=40), checked timestamptz not null default now(), approved_since timestamptz, told timestamptz);
alter table bt_notify.approved_orders enable row level security;
revoke all on bt_notify.approved_orders from public,anon,authenticated;

create function bt_notify.approved_due() returns table(order_id text,link uuid,reference text,customer text,phone text,tour text,day date,amount int)
language sql stable security definer set search_path to '' as $f$
 select x.o,x.l,x.reference,x.customer_name,x.whatsapp,x.excursion,x.excursion_date,x.a from (
  select r.paypal_order_id o,r.paypal_link l,r.reference,r.customer_name,r.whatsapp,r.excursion,r.excursion_date,
    case when r.excursion in ('Barco privado','Lancha privada') or r.excursion like 'Adventure Park · Catamarán privado%' then (r.total_usd*2/5)::int else r.total_usd::int end a
   from public.beditour_reservations r where r.paypal_state='created' and r.payment_status='pending' and r.reservation_status<>'cancelled'
  union all
  select s.paypal_order_id,s.link,r.reference,r.customer_name,r.whatsapp,r.excursion,r.excursion_date,s.amount::int
   from public.beditour_balances s join public.beditour_reservations r on r.id=s.booking where s.paypal_state='created' and s.cash_at is null and r.reservation_status<>'cancelled'
 ) x left join bt_notify.approved_orders k on k.id=x.o
 where x.o is not null and x.excursion_date>=(now() at time zone 'America/Santo_Domingo')::date and k.told is null
 order by k.checked nulls first limit 10;
$f$;
revoke all on function bt_notify.approved_due() from public,anon,authenticated;

-- list: órdenes por revisar. seen: se avisa solo si sigue aprobada en dos revisiones separadas (el cliente puede estar volviendo).
create function public.bt_notify_approved(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare k bt_notify.approved_orders; d record;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'op'='list' then return (select coalesce(jsonb_agg(order_id),'[]') from bt_notify.approved_due());
 elsif p->>'op'='release' then update bt_notify.approved_orders set told=null where id=p->>'order';return 'true'::jsonb;
 elsif p->>'op'='seen' then
  select * into d from bt_notify.approved_due() a where a.order_id=p->>'order' limit 1;
  if not found then return null;end if;
  insert into bt_notify.approved_orders(id) values(d.order_id) on conflict do nothing;
  update bt_notify.approved_orders set checked=now(),approved_since=case when (p->>'approved')::boolean then coalesce(approved_since,now()) end
   where id=d.order_id returning * into k;
  if k.approved_since is null or k.approved_since>now()-interval '8 minutes' or k.told is not null then return null;end if;
  update bt_notify.approved_orders set told=now() where id=k.id;
  return jsonb_build_object('link',d.link,'reference',d.reference,'customer',d.customer,'phone',d.phone,'tour',d.tour,'date',d.day,'amount',d.amount);
 end if;
 return null;
end $f$;
revoke all on function public.bt_notify_approved(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_approved(jsonb) to service_role;

do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''approved''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 begin
  if exists(select from bt_notify.approved_due()) and not exists(select from bt_notify.calls where kind='approved' and made>now()-interval '10 minutes') then perform bt_notify.wake('approved');end if;
 exception when others then raise warning 'aprobado: %',sqlerrm;end;$x$);
end $migration$;
