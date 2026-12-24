-- Ejecutar en una transacción con ROLLBACK. No deja reservas ni avisos.
do $t$
declare i int; a uuid[]:='{}'; b uuid; r public.beditour_reservations; j jsonb; d date:=(now() at time zone 'America/Santo_Domingo')::date+40;
begin
 update bt_notify.config set active=false;
 perform set_config('request.jwt.claims','{"role":"service_role"}',true);
 for i in 1..7 loop
  insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,jetski_shift,jetski_single,jetski_double,customer_name,whatsapp,email,pickup,notes,payment_method,policy_accepted_at,policy_version,rate_key,paypal_link)
  values(gen_random_uuid(),'Jet ski en Cañitas',d,'Punta Cana',0,0,0,0,0,220,2,1,0,1,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba','Idioma: en',case when i=1 then 'online' else 'cash' end,now(),'jetski-2026-12-24','t',null) returning id into b;
  a:=a||b;
 end loop;
 select * into r from public.beditour_reservations where id=a[1];
 assert r.reservation_status='pending' and r.paypal_link is null and r.total_usd=220,'alta';
 begin update public.beditour_reservations set payment_status='paid' where id=a[2];assert false,'pagada sin aceptar';exception when raise_exception then null;end;
 assert (public.bt_notify_cash(jsonb_build_object('op','read','ref',r.reference))->>'state')='jetski','cobro bloqueado';
 j:=public.bt_notify_jetski(jsonb_build_object('op','yes','ref',r.reference));
 assert (j->>'done')::boolean and j->>'state'='confirmed' and j->>'link' is not null and (j->>'free')::int=5,j::text;
 assert public.beditour_payable((j->>'link')::uuid),'pagable tras aceptar';
 assert exists(select from bt_notify.jobs where booking=a[1] and revision=501 and payload->>'kind'='jet_ok'),'aviso ok';
 for i in 2..5 loop
  j:=public.bt_notify_jetski(jsonb_build_object('op','yes','ref',(select reference from public.beditour_reservations where id=a[i])));assert j->>'state'='confirmed',j::text;
 end loop;
 j:=public.bt_notify_jetski(jsonb_build_object('op','yes','ref',(select reference from public.beditour_reservations where id=a[6])));
 assert j->>'state'='full' and not (j->>'done')::boolean and (j->>'free')::int=0,'sexto jet ski: '||j::text;
 j:=public.bt_notify_jetski(jsonb_build_object('op','no','ref',(select reference from public.beditour_reservations where id=a[6])));
 assert j->>'state'='cancelled' and exists(select from bt_notify.jobs where booking=a[6] and payload->>'kind'='jet_no'),'rechazo';
 begin
  insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,jetski_shift,jetski_single,jetski_double,customer_name,whatsapp,email,pickup,payment_method,policy_accepted_at,policy_version,rate_key)
  values(gen_random_uuid(),'Jet ski en Cañitas',d,'Punta Cana',0,0,0,0,0,190,1,1,1,0,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba','cash',now(),'jetski-2026-12-24','t');
  assert false,'turno lleno';
 exception when raise_exception then assert sqlerrm='BEDITOUR_NO_AVAILABILITY',sqlerrm;end;
 -- El otro turno sigue libre.
 insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,jetski_shift,jetski_single,jetski_double,customer_name,whatsapp,email,pickup,payment_method,policy_accepted_at,policy_version,rate_key)
  values(gen_random_uuid(),'Jet ski en Cañitas',d,'Punta Cana',0,0,0,0,0,950,5,2,5,0,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba','cash',now(),'jetski-2026-12-24','t');
 begin
  insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,jetski_shift,jetski_single,jetski_double,customer_name,whatsapp,email,pickup,payment_method,policy_accepted_at,policy_version,rate_key)
  values(gen_random_uuid(),'Jet ski en Cañitas',d,'Punta Cana',0,0,0,0,0,100,1,2,1,0,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba','cash',now(),'jetski-2026-12-24','t');
  assert false,'precio alterado';
 exception when check_violation then null;end;
 j:=public.bt_notify_driver(jsonb_build_object('ref',r.reference));
 assert j->>'body' like '%1 jet ski doble%' and j->>'body' like '%8:00 AM%',j->>'body';
 -- Las demás excursiones siguen igual.
 insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,buggy_shift,buggy_double,buggy_family,customer_name,whatsapp,email,pickup,payment_method,rate_key)
  values(gen_random_uuid(),'Buggy',d,'Punta Cana',0,0,0,0,0,75,2,1,1,0,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba','cash','t') returning * into r;
 assert r.reservation_status='confirmed','buggy';
end $t$;
