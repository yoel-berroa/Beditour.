-- Base de pruebas local; nunca contra producción. Todo se revierte.
begin;
create function pg_temp.pago(l uuid,o text,who text,same boolean,paid boolean default false) returns jsonb language sql as $$select public.beditour_payer(jsonb_build_object('op','check','link',l,'order',o,'payer',who,'same',same,'paid',paid,'auth',null))$$;
create function pg_temp.nueva(who text,mail text,days int,total int,owner text) returns uuid language plpgsql as $$
declare l uuid:=gen_random_uuid();begin
 insert into public.beditour_reservations(customer_name,excursion_date,email,payment_status,paypal_link,total_usd) values(who,(now() at time zone 'America/Santo_Domingo')::date+days,mail,'pending',l,total);
 perform public.beditour_payer(jsonb_build_object('op','accept','link',l,'version','v','statement','Acepto','method','card','owner',owner,'ip','203.0.113.5','agent','QA'));return l;end$$;
create function pg_temp.avisos(k text) returns bigint language sql as $$select count(*) from bt_notify.jobs where payload->>'kind'=k$$;
do $t$
declare l uuid; a jsonb; k uuid; t uuid; ref text; f text;
begin
 -- Normal
 l:=pg_temp.nueva('Ana','a@example.invalid',5,130,'own');assert (pg_temp.pago(l,'ORDEN00001','Ana',true)->>'allow')::boolean,'normal';
 l:=pg_temp.nueva('Eva','e@example.invalid',5,2000,'own');assert (pg_temp.pago(l,'ORDEN00002','Eva',true)->>'allow')::boolean,'cara pero lejana';
 l:=pg_temp.nueva('Eli','el@example.invalid',1,130,'own');assert (pg_temp.pago(l,'ORDEN00003','Eli',true)->>'allow')::boolean,'mañana pero barata';
 -- Cara para mañana: basta la conformidad
 l:=pg_temp.nueva('Leo','l@example.invalid',1,500,'own');a:=pg_temp.pago(l,'ORDEN00004','Leo',true);assert not (a->>'allow')::boolean and not (a->>'friend')::boolean;
 a:=public.beditour_payer(jsonb_build_object('op','hold','link',l,'order','ORDEN00004','held',true,'auth','RET1','amount',500));
 assert (a->>'until')::timestamptz=now()+interval '2 hours','dos horas';
 a:=public.beditour_identity(jsonb_build_object('op','read','token',a->>'token'));assert not (a->>'photo')::boolean and (a->>'open')::boolean,'sin foto';
 insert into bt_notify.contact(booking,pickup_time) values((select id from public.beditour_reservations where paypal_link=l),'08:20');
 -- Poner la hora no cambia el plazo
 update bt_notify.contact set pickup_time='09:45' where booking=(select id from public.beditour_reservations where paypal_link=l);
 select reference into ref from public.beditour_reservations where paypal_link=l;
 a:=public.bt_notify_pickup(jsonb_build_object('ref',ref));assert a->>'time'='09:45:00' and a->>'old'='08:20:00','cambio de hora';
 assert (a->>'limit')::timestamptz=now()+interval '2 hours','la recogida no mueve el plazo';
 update bt_notify.contact set pickup_time='09:45' where booking=(select id from public.beditour_reservations where paypal_link=l);
 assert (select count(*) from bt_notify.jobs j join public.beditour_reservations q on q.id=j.booking where q.reference=ref and payload->>'kind'='id_request')=1,'un solo correo';
 -- Pareja, familiar...: siempre enlace, aunque el nombre coincida
 foreach f in array array['friend','family','partner','other'] loop
  l:=pg_temp.nueva('B'||f,f||'@example.invalid',9,130,f);a:=pg_temp.pago(l,'ORDEN'||f,'B'||f,true);assert not (a->>'allow')::boolean and (a->>'friend')::boolean,f;end loop;
 -- Nombres distintos en pocos días
 l:=pg_temp.nueva('Sol','s@example.invalid',9,130,'own');perform pg_temp.pago(l,'ORDEN00005','Uno',false);l:=pg_temp.nueva('Sol','S@example.invalid',9,130,'own');
 a:=pg_temp.pago(l,'ORDEN00006','Sol',true);assert not (a->>'allow')::boolean and (select reasons='{several}' from bt_notify.payer_checks where order_id='ORDEN00006'),'varios';
 -- Plazos, con la hora de pago en RD
 assert (select bool_and(bt_notify.verify_until(z.e::date,z.pay::timestamptz)=z.want::timestamptz) from (values
  ('2027-01-11','2027-01-10 20:40-04','2027-01-10 22:40-04'),('2027-01-11','2027-01-10 23:50-04','2027-01-11 01:50-04'),('2027-01-10','2027-01-10 07:00-04','2027-01-10 09:00-04'),
  ('2027-01-12','2027-01-10 20:40-04','2027-01-11 20:00-04'),('2027-01-13','2027-01-10 09:00-04','2027-01-12 09:00-04'),('2027-01-13','2027-01-10 20:40-04','2027-01-12 20:00-04'),('2027-03-01','2027-01-10 20:40-04','2027-01-12 20:40-04')) z(e,pay,want)),'plazos';
 -- Recorrido completo
 l:=pg_temp.nueva('Mar','m@example.invalid',9,130,'own');perform pg_temp.pago(l,'ORDEN00007','Pedro',false);
 for i in 1..2 loop a:=public.beditour_payer(jsonb_build_object('op','hold','link',l,'order','ORDEN00007','held',true,'auth','RET2','amount',130));end loop;
 t:=(a->>'token')::uuid;select id into k from bt_notify.payer_checks where token=t;select reference into ref from public.beditour_reservations where paypal_link=l;
 assert (select count(*) from bt_notify.jobs where payload->>'id'=k::text)=2,'un aviso y un correo';
 a:=public.beditour_identity(jsonb_build_object('op','claim','token',t));assert a->>'payer'='Pedro' and (a->>'photo')::boolean;
 a:=public.beditour_identity(jsonb_build_object('op','sent','token',t,'message',9,'photo',true,'document','id','statement','Autorizo','ip','203.0.113.7','agent','QA'));
 a:=public.beditour_identity(jsonb_build_object('op','read','token',t));assert (a->>'sent')::boolean and a->>'payer' is null,'no muestra al pagador';
 a:=public.bt_notify_payer(jsonb_build_object('id',k,'choice','ok'));assert (a->>'fresh')::boolean and (a->>'photo_msg')::int=9 and a->>'link'=l::text;
 a:=public.bt_notify_payer(jsonb_build_object('id',k,'choice','no'));assert not (a->>'fresh')::boolean and a->>'decision'='ok','una sola decisión';
 assert public.beditour_identity(jsonb_build_object('op','claim','token',t))->>'error' is not null,'ya decidido';
 assert (pg_temp.pago(l,'ORDEN00007','Pedro',false)->>'allow')::boolean;
 assert public.bt_notify_payer('{"op":"unsettled"}')=jsonb_build_array(l),'por cobrar';
 perform pg_temp.pago(l,'ORDEN00007','Pedro',false,true);for i in 1..2 loop perform public.beditour_payer(jsonb_build_object('op','settled','link',l,'order','ORDEN00007','outcome','charged'));end loop;
 assert public.bt_notify_payer('{"op":"unsettled"}')='[]'::jsonb and pg_temp.avisos('id_ok')=1 and pg_temp.avisos('id_charged')=1 and pg_temp.avisos('payer_late')=0,'cobrado';
 a:=public.bt_notify_checkin(jsonb_build_object('op','proof','ref',ref));assert a->'payers'->0->>'identity' is not null and a->'payers'->0->'agreed'->>'statement'='Autorizo' and a->'payers'->0->'agreed'->>'document'='id' and jsonb_array_length(a->'consents')=1,'prueba';
 -- Vence sin respuesta; con foto espera más
 l:=pg_temp.nueva('Paz','p@example.invalid',9,130,'own');perform pg_temp.pago(l,'ORDEN00008','Otro',false);perform public.beditour_payer(jsonb_build_object('op','hold','link',l,'order','ORDEN00008','held',true,'auth','RET3','amount',130));
 perform bt_notify.identity_expire();assert pg_temp.avisos('id_expired')=0;
 update bt_notify.payer_checks set deadline=now()-interval '1 minute',photo_at=now() where order_id='ORDEN00008';perform bt_notify.identity_expire();assert pg_temp.avisos('id_expired')=0 and pg_temp.avisos('id_remind')=0,'con respuesta espera';
 update bt_notify.payer_checks set photo_at=now()-interval '20 minutes' where order_id='ORDEN00008';perform bt_notify.identity_expire();perform bt_notify.identity_expire();assert pg_temp.avisos('id_remind')=1 and pg_temp.avisos('id_expired')=0,'un recordatorio';
 update bt_notify.payer_checks set photo_at=null where order_id='ORDEN00008';perform bt_notify.identity_expire();perform bt_notify.identity_expire();assert pg_temp.avisos('id_expired')=1,'vencida';
 assert pg_temp.pago(l,'ORDEN00008','Otro',false)->>'decision'='no';
 perform pg_temp.pago(l,'ORDEN00009','Paz',true);assert not (select 'before'=any(reasons) from bt_notify.payer_checks where order_id='ORDEN00009'),'vencido no es rechazo';
 update bt_notify.payer_checks set expired=false where order_id='ORDEN00008';perform pg_temp.pago(l,'ORDEN00011','Paz',true);assert (select 'before'=any(reasons) from bt_notify.payer_checks where order_id='ORDEN00011'),'tras un rechazo siempre se revisa';
 -- Sin nombre de PayPal
 l:=pg_temp.nueva('Teo','t@example.invalid',9,130,'own');assert (pg_temp.pago(l,'ORDEN00010',null,null)->>'allow')::boolean;perform pg_temp.pago(l,'ORDEN00010',null,null,true);assert pg_temp.avisos('payer_unknown')=1;
 -- Disputas
 update public.beditour_reservations set paypal_capture_id='CAP9' where paypal_link=l returning reference into ref;
 a:=public.bt_notify_dispute(jsonb_build_object('op','save','id','PP-1','status','OPEN','stage','INQUIRY','updated','u1','captures',jsonb_build_array('CAP9'),'refs','[]'::jsonb,'data','{}'::jsonb));assert a->>'news'='new' and a->>'reference'=ref,'caso';
 a:=public.bt_notify_dispute(jsonb_build_object('op','save','id','PP-1','status','OPEN','stage','INQUIRY','updated','u2','captures','[]'::jsonb,'refs','[]'::jsonb));assert a->>'news' is null and a->>'reference'=ref;
 a:=public.bt_notify_dispute(jsonb_build_object('op','save','id','PP-1','status','RESOLVED','stage','INQUIRY','updated','u3','captures','[]'::jsonb,'refs','[]'::jsonb));assert a->>'news'='change';
 perform public.bt_notify_dispute('{"op":"release","id":"PP-1"}');assert public.bt_notify_dispute('{"op":"known"}')->'known'='{}'::jsonb;
 perform bt_notify.recover();
 foreach f in array array['public.bt_notify_pickup(jsonb)','public.beditour_payer(jsonb)','public.bt_notify_payer(jsonb)','public.bt_notify_dispute(jsonb)','public.beditour_identity(jsonb)','bt_notify.payer_job(uuid,text,text)','bt_notify.identity_expire()'] loop assert not has_function_privilege('anon',f,'execute') and not has_function_privilege('authenticated',f,'execute'),f;end loop;
end $t$;
rollback;
