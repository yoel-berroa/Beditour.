-- Base local desechable con la migración aplicada; nunca contra producción.
begin;
do $t$
declare a jsonb; i uuid;
begin
 insert into public.beditour_reservations(reference,customer_name,excursion_date,email,payment_status,payment_method,paypal_received_usd,paypal_received_at,availability,paypal_state) values
  ('BED-000000000001','Efectivo',current_date,'a@example.invalid','pending','cash',null,null,null,null),('BED-000000000002','Tarjeta',current_date,'b@example.invalid','pending','online',null,null,null,'capturing'),
  ('BED-000000000003','Sin correo',current_date,null,'pending','cash',null,null,null,null),('BED-000000000004','Privada',current_date,'c@example.invalid','pending','online',null,null,'approved',null);
 a:=public.bt_notify_cash('{"op":"read","ref":"BED-000000000001"}');assert a->>'state'='due' and not (a->>'done')::boolean;assert (select count(*) from bt_notify.jobs)=0,'leer no cobra';
 assert public.bt_notify_cash('{"op":"confirm","ref":"BED-000000000001","amount":1}')->>'state'='changed';
 a:=public.bt_notify_cash('{"op":"confirm","ref":"BED-000000000001","amount":130}');assert (a->>'done')::boolean and a->>'state'='paid';
 a:=public.bt_notify_cash('{"op":"confirm","ref":"BED-000000000001","amount":130}');assert not (a->>'done')::boolean,'segundo toque';
 assert (select count(*)=3 and bool_and(payload->>'method'='cash' and (payload->>'amount')::int=130) from bt_notify.jobs),'recibo y aviso';
 update public.beditour_reservations set payment_status='pending' where reference='BED-000000000001';update public.beditour_reservations set payment_status='paid' where reference='BED-000000000001';
 assert (select count(*) from bt_notify.jobs)=3,'sin duplicar';
 assert public.bt_notify_cash('{"op":"confirm","ref":"BED-000000000002","amount":130}')->>'state'='paypal';
 update public.beditour_reservations set payment_status='paid',paypal_state='paid',paypal_checkout_method='card',paypal_received_usd=130,paypal_capture_id='CAP',paypal_received_at=now() where reference='BED-000000000002' returning id into i;
 assert (select count(*)=3 and bool_and(payload->>'method'='card' and payload->>'capture'='CAP') from bt_notify.jobs where booking=i),'tarjeta';
 perform public.bt_notify_cash('{"op":"confirm","ref":"BED-000000000003","amount":130}');assert (select string_agg(channel,',' order by channel) from bt_notify.jobs j join public.beditour_reservations r on r.id=j.booking where r.customer_name='Sin correo')='admin,telegram';
 assert public.bt_notify_cash('{"op":"confirm","ref":"BED-000000000004","amount":130}')->>'state'='private';
 update public.beditour_reservations set availability='secured',paypal_state='paid',paypal_received_usd=52 where reference='BED-000000000004' returning id into i;
 assert (select count(*)=2 and bool_and((payload->>'amount')::int=52 and payload->>'part'='deposit') from bt_notify.jobs where booking=i and revision=400),'anticipo';
 insert into public.beditour_balances(booking,amount) values(i,78);update public.beditour_balances set cash_at=now() where booking=i;
 assert (select count(*)=2 and bool_and((payload->>'amount')::int=78 and (payload->>'prior')::int=52 and payload->>'part'='full' and payload->>'method'='cash') from bt_notify.jobs where booking=i and revision=401),'saldo en efectivo';
 assert (select payment_status='paid' from public.beditour_reservations where id=i) and (select count(*) from bt_notify.jobs where booking=i and revision=400)=2,'sin recibo repetido';
 assert public.bt_notify_cash('{"op":"read","ref":"BED-X"}') is null;
 begin perform set_config('t.role','anon',true);perform public.bt_notify_cash('{}');raise 'abierta';exception when insufficient_privilege then null;end;
 assert not has_function_privilege('authenticated','public.bt_notify_cash(jsonb)','execute');
end $t$;
rollback;
