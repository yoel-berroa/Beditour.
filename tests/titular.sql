-- Base de pruebas local; nunca contra producción. Todo se revierte.
begin;
do $t$
declare l uuid:=gen_random_uuid(); r uuid; ref text; a jsonb; k uuid; f text;
begin
 insert into public.beditour_reservations(customer_name,excursion_date,email,payment_status,paypal_link,paypal_capture_id) values('Ana',current_date+3,'a@example.invalid','pending',l,'CAP9') returning id,reference into r,ref;
 assert (public.beditour_payer(jsonb_build_object('op','accept','link',l,'version','v','statement','Acepto','method','card','ip','203.0.113.5','agent','QA'))->>'ok')::boolean;
 a:=public.beditour_payer(jsonb_build_object('op','check','link',l,'order','ORDEN00001','payer','Pedro','same',false,'paid',false,'auth',null));assert not (a->>'allow')::boolean,'detenido';
 perform public.beditour_payer(jsonb_build_object('op','check','link',l,'order','ORDEN00001','payer','Pedro','same',false,'paid',false,'auth',null));
 assert (select count(*) from bt_notify.jobs where payload->>'kind'='payer_hold')=1,'un solo aviso';
 select id into k from bt_notify.payer_checks;
 a:=public.bt_notify_payer(jsonb_build_object('id',k,'choice','no'));assert a->>'decision'='no';
 a:=public.bt_notify_payer(jsonb_build_object('id',k,'choice','ok'));assert a->>'link'=l::text and (a->>'fresh')::boolean;
 perform public.bt_notify_payer(jsonb_build_object('id',k,'choice','ok'));assert (select count(*) from bt_notify.jobs where payload->>'kind'='payer_ok')=1,'un correo';
 assert (public.beditour_payer(jsonb_build_object('op','check','link',l,'order','ORDEN00002','payer','PEDRO','same',false,'paid',false))->>'allow')::boolean,'mismo pagador aceptado';
 assert not (public.beditour_payer(jsonb_build_object('op','check','link',l,'order','ORDEN00003','payer','Luis','same',false,'paid',false))->>'allow')::boolean,'otro no';
 assert (public.beditour_payer(jsonb_build_object('op','check','link',l,'order','ORDEN00002','payer','PEDRO','same',false,'paid',true,'auth',jsonb_build_object('status','Y','shift','POSSIBLE')))->>'allow')::boolean;
 assert (public.beditour_payer(jsonb_build_object('op','check','link',l,'order','ORDEN00004','payer',null,'same',null,'paid',true))->>'allow')::boolean;
 assert (select count(*) from bt_notify.jobs where payload->>'kind'='payer_unknown')=1,'sin nombre';
 a:=public.bt_notify_checkin(jsonb_build_object('op','proof','ref',ref));assert jsonb_array_length(a->'payers')=2 and jsonb_array_length(a->'consents')=1 and a->'payers'->0->'auth'->>'status'='Y','prueba';
 a:=public.bt_notify_dispute(jsonb_build_object('op','save','id','PP-1','status','OPEN','stage','INQUIRY','updated','u1','captures',jsonb_build_array('CAP9'),'refs','[]'::jsonb,'data','{}'::jsonb));assert a->>'news'='new' and a->>'reference'=ref,'caso';
 a:=public.bt_notify_dispute(jsonb_build_object('op','save','id','PP-1','status','OPEN','stage','INQUIRY','updated','u2','captures','[]'::jsonb,'refs','[]'::jsonb));assert a->>'news' is null and a->>'reference'=ref;
 a:=public.bt_notify_dispute(jsonb_build_object('op','save','id','PP-1','status','RESOLVED','stage','INQUIRY','updated','u3','captures','[]'::jsonb,'refs','[]'::jsonb));assert a->>'news'='change';
 assert public.bt_notify_dispute('{"op":"known"}')->'known'->>'PP-1'='u3';
 perform public.bt_notify_dispute('{"op":"release","id":"PP-1"}');assert public.bt_notify_dispute('{"op":"known"}')->'known'='{}'::jsonb;
 foreach f in array array['public.beditour_payer(jsonb)','public.bt_notify_payer(jsonb)','public.bt_notify_dispute(jsonb)','bt_notify.payer_job(uuid,text,text)'] loop assert not has_function_privilege('anon',f,'execute') and not has_function_privilege('authenticated',f,'execute'),f;end loop;
end $t$;
rollback;
