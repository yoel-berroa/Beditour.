-- Base de pruebas local con la migración aplicada; nunca contra producción. Todo se revierte.
begin;
do $t$
declare d date:=bt_notify.checkin_today(); a jsonb; l uuid; ref text; n int;
begin
 insert into public.beditour_reservations(customer_name,excursion_date,email,payment_status,reservation_status) values
  ('Ana',d,'a@example.invalid','paid','confirmed'),('Luis',d,'l@example.invalid','paid','confirmed'),('Sin pagar',d,'s@example.invalid','pending','confirmed'),
  ('Cancelada',d,'c@example.invalid','paid','cancelled'),('Mañana',d+1,'m@example.invalid','paid','confirmed'),('Prueba Controlada',d,'p@example.invalid','paid','confirmed'),('Sin correo',d,null,'paid','confirmed');
 perform bt_notify.checkin_prepare();perform bt_notify.checkin_prepare();
 assert (select count(*) from bt_notify.checkins)=3,'solo confirmadas de hoy, una vez';
 assert (select count(*) from bt_notify.jobs)=2,'correos';
 a:=public.bt_notify_checkin('{"op":"take"}');assert jsonb_array_length(a->'fresh')=3 and jsonb_array_length(a->'rows')=3,'nuevos';
 assert jsonb_array_length(public.bt_notify_checkin('{"op":"take"}')->'fresh')=0,'sin duplicar';
 perform public.bt_notify_checkin(jsonb_build_object('op','release','fresh',a->'fresh','done','[]'::jsonb));
 assert jsonb_array_length(public.bt_notify_checkin('{"op":"take"}')->'fresh')=3,'reintento';
  assert (public.bt_notify_checkin('{"op":"today"}')->'rows'->0->>'people')='2' and (public.bt_notify_checkin('{"op":"today"}')->'rows'->0->>'hotel')='H','hotel y personas';
 select c.link,r.reference into l,ref from bt_notify.checkins c join public.beditour_reservations r on r.id=c.booking where r.customer_name='Ana';
 a:=public.beditour_checkin(jsonb_build_object('link',l,'action','read'));assert (a->>'open')::boolean and a->>'confirmed' is null,'leer no confirma';
 a:=public.beditour_checkin(jsonb_build_object('link',l,'action','confirm','lat',18.3,'lng',-68.8,'accuracy',10,'ip','203.0.113.5','agent','QA','lang','es','statement','Sí'));
 assert a->>'confirmed' is not null and not (a->>'open')::boolean,'confirma';
 perform public.beditour_checkin(jsonb_build_object('link',l,'action','confirm','lat',1,'lng',1,'ip','x'));
 assert (select lat=18.3 and ip='203.0.113.5' from bt_notify.checkins where link=l),'no se sobrescribe';
 a:=public.bt_notify_checkin('{"op":"take"}');assert a->'done'=jsonb_build_array(ref),'aviso de confirmación';
 assert jsonb_array_length(public.bt_notify_checkin(jsonb_build_object('op','proof','ref',ref))->'checks')=1,'prueba';
 -- Otro día o reserva cancelada: el enlace no confirma.
 select link into l from bt_notify.checkins c join public.beditour_reservations r on r.id=c.booking where customer_name='Luis';
 update public.beditour_reservations set reservation_status='cancelled' where customer_name='Luis';
 a:=public.beditour_checkin(jsonb_build_object('link',l,'action','confirm'));assert a->>'confirmed' is null and not (a->>'open')::boolean,'cancelada';
 assert jsonb_array_length(public.bt_notify_checkin('{"op":"today"}')->'rows')=2,'la cancelada no cuenta';
 assert public.beditour_checkin(jsonb_build_object('link',gen_random_uuid(),'action','read')) is null,'enlace ajeno';
 perform bt_notify.recover();
 begin perform set_config('t.role','anon',true);perform public.beditour_checkin('{}');raise 'abierta';exception when insufficient_privilege then null;end;
 assert not has_function_privilege('anon','public.beditour_checkin(jsonb)','execute') and not has_function_privilege('authenticated','public.bt_notify_checkin(jsonb)','execute'),'permisos';
end $t$;
rollback;
