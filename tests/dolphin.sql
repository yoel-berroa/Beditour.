-- Run inside BEGIN / ROLLBACK only. pg_net never dispatches in a rolled-back transaction.
begin;
set local role service_role;
do $$
declare r public.beditour_reservations; resp jsonb; n int; item record; v text; closed boolean;
begin
 for item in select * from (values ('online','paypal','approve'),('online','card','accept'),('cash','cash','approve'),('cash','cash','reject'),('online','paypal','decline')) cases(method,choice,act)
 loop
 insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,customer_name,whatsapp,email,pickup,payment_method,rate_key,dolphin)
 values(gen_random_uuid(),'Delfines en Punta Cana',date '2090-04-10','Punta Cana',0,0,0,0,0,'Prueba Controlada','+18095550101','fixture@example.invalid','Majestic Mirage',item.method,'fixture',
 jsonb_build_object('qty','[1,1,1,1,2]'::jsonb,'requested','3','method',item.choice,'quote_version','dolphin-2026-12-21-v3','expected_total',475))
 returning * into r;
 assert r.total_usd=475 and r.passenger_count=6 and r.reservation_status='pending' and (r.paypal_link is not null)=(item.method='online') and r.dolphin->>'cost' is not null;
 assert not public.beditour_payable(r.tracking_key);
 assert item.method='cash' or public.beditour_payable(r.paypal_link);
 assert (public.beditour_window(r.excursion,r.excursion_date,null)->>'reason') is null;
 assert jsonb_array_length(bt_notify.manage(jsonb_build_object('op','record','ref',r.reference))->'jobs')=3;
 begin
  perform bt_notify.manage(jsonb_build_object('op','time','ref',r.reference,'value','10:00'));
  raise exception 'time change';exception when raise_exception then if sqlerrm<>'USE_DOLPHIN_SLOTS' then raise;end if;end;
 begin
  update public.beditour_reservations set reservation_status='confirmed' where id=r.id;
  raise exception 'unexpected payment';exception when check_violation then null;end;
 resp:=public.bt_notify_dolphin(jsonb_build_object('track',r.tracking_key,'op','track'));
 assert not (resp->'details'?'cost') and (resp->>'link' is not null)=(item.method='online');
 begin
  perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',0,'op','propose','slot','2'));
  raise exception 'wrong slot';exception when raise_exception then if sqlerrm<>'INVALID_ACTION' then raise;end if;end;
 if item.act in ('accept','decline') then
  perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',0,'op','propose','slot','5'));
  resp:=public.bt_notify_dolphin(jsonb_build_object('track',r.tracking_key,'op','track'));
  assert resp->>'link' is null and resp#>>'{details,offer}'='5';
  begin
   perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',1,'op','approve'));
   raise exception 'unauthorized';exception when raise_exception then if sqlerrm<>'INVALID_ACTION' then raise;end if;end;
  resp:=public.bt_notify_dolphin(jsonb_build_object('track',r.tracking_key,'rev',1,'op',item.act,'slot','5'));
 else
  perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',0,'op',item.act));
 end if;
 begin
  perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',0,'op','approve'));
  raise exception 'double decision';exception when raise_exception then if sqlerrm<>'STALE' then raise;end if;end;
 select * into r from public.beditour_reservations where id=r.id;
 if item.act in ('reject','decline') then
  assert r.reservation_status='cancelled' and not coalesce(public.beditour_payable(r.paypal_link),false);
 else
  assert r.reservation_status='confirmed' and r.dolphin->>'final'=(case when item.act='accept' then '5' else '3' end);
  if item.method='online' then
   assert public.beditour_payable(r.paypal_link);
   update public.beditour_reservations set paypal_state='creating',paypal_attempt=gen_random_uuid() where id=r.id;
   update public.beditour_reservations set paypal_state='created',paypal_order_id=gen_random_uuid()::text where id=r.id;
   update public.beditour_reservations set paypal_state='capturing' where id=r.id;
   update public.beditour_reservations set paypal_state='paid',paypal_received_usd=475,paypal_received_at=now(),paypal_capture_id=gen_random_uuid()::text,payment_status='paid',dolphin_fee=11.50 where id=r.id;
   assert not public.beditour_payable(r.paypal_link);
  else
   assert r.paypal_link is null;
   update public.beditour_reservations set payment_status='paid' where id=r.id;
  end if;
 end if;
 select count(*) into n from bt_notify.jobs where booking=r.id;
 assert n=(case item.act when 'reject' then 6 when 'accept' then 12 else 9 end);
 assert not exists(select from bt_notify.jobs where booking=r.id and channel='client' and (payload->'dolphin'?'cost' or payload->>'track' is null));
 end loop;
 -- Pago al reservar: se paga primero y después se confirma, se propone otro turno o se rechaza.
 for item in select * from (values ('approve'),('accept'),('decline'),('reject')) cases(act)
 loop
  insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,customer_name,whatsapp,email,pickup,payment_method,rate_key,dolphin)
  values(gen_random_uuid(),'Delfines en Punta Cana',date '2090-04-10','Punta Cana',0,0,0,0,0,'Prueba Controlada','+18095550101','fixture@example.invalid','Majestic Mirage','online','fixture',
  jsonb_build_object('qty','[1,1,1,1,2]'::jsonb,'requested','3','method','paypal','quote_version','dolphin-2026-12-21-v3','expected_total',475))
  returning * into r;
  update public.beditour_reservations set paypal_state='creating',paypal_attempt=gen_random_uuid() where id=r.id;
  update public.beditour_reservations set paypal_state='created',paypal_order_id=gen_random_uuid()::text where id=r.id;
  update public.beditour_reservations set paypal_state='capturing' where id=r.id;
  update public.beditour_reservations set paypal_state='paid',paypal_received_usd=475,paypal_received_at=now(),paypal_capture_id=gen_random_uuid()::text,payment_status='paid',dolphin_fee=11.50 where id=r.id;
  if item.act in ('accept','decline') then
   perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',0,'op','propose','slot','5'));
   resp:=public.bt_notify_dolphin(jsonb_build_object('track',r.tracking_key,'op','track'));
   assert (resp->>'paid')::boolean and resp->>'link' is null;
   perform public.bt_notify_dolphin(jsonb_build_object('track',r.tracking_key,'rev',1,'op',item.act,'slot','5'));
  else
   perform public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'rev',0,'op',item.act));
  end if;
  select * into r from public.beditour_reservations where id=r.id;
  assert r.payment_status='paid' and r.paypal_link is not null and not public.beditour_payable(r.paypal_link);
  assert r.reservation_status=(case when item.act in ('approve','accept') then 'confirmed' else 'cancelled' end);
  select count(*) into n from bt_notify.jobs where booking=r.id;
  assert n=(case when item.act in ('accept','decline') then 12 else 9 end);
  assert (public.bt_notify_dolphin(jsonb_build_object('ref',r.reference,'op','details'))->>'paid')::boolean;
 end loop;
 -- Bayahibe: one paid entry plus three free participants, no transport for free entries.
 for item in select * from (values (date '2099-02-02',true),(date '2099-02-05',true),(date '2099-02-03',false)) x(day,valid)
 loop
  begin
   insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,customer_name,whatsapp,email,pickup,payment_method,rate_key,dolphin)
   values(gen_random_uuid(),'Delfines en Punta Cana',item.day,'Bayahibe',0,0,0,0,0,'Prueba Controlada','+18095550101','fixture@example.invalid','Sunscape Dominicus','cash','fixture',
    jsonb_build_object('qty','[1,0,0,0,3]'::jsonb,'requested','B','method','cash','quote_version','dolphin-2026-12-21-v3','expected_total',135))
   returning * into r;
   assert item.valid and r.total_usd=135 and r.passenger_count=4 and r.dolphin->>'transport_supplement'='15';
  exception when raise_exception then
   if item.valid or sqlerrm<>'INVALID_DOLPHIN_REQUEST' then raise;end if;
  end;
 end loop;
 if not exists(select 1 from bt_notify.jobs where state in ('sending','pending','quota') and due<=now() and payload->>'customer' is distinct from 'Prueba Controlada') then
  resp:=public.bt_notify_claim('telegram');
  if resp is not null then assert resp#>>'{data,customer}'='Prueba Controlada' and resp#>>'{data,dolphin,cost}' is not null;end if;
  resp:=public.bt_notify_claim('mail');
  if resp is not null then assert resp#>>'{data,customer}'='Prueba Controlada' and resp#>>'{data,dolphin,state}' is not null;end if;
 end if;
end $$;
reset role;
do $$
begin
 assert not has_function_privilege('anon','public.bt_notify_dolphin(jsonb)','execute');
 assert beditour_private.reason('Delfines en Punta Cana','2090-12-25','2090-01-03')='schedule';
 assert beditour_private.reason('Delfines en Punta Cana','2091-01-01','2090-12-30')='schedule';
 assert beditour_private.reason('Delfines en Punta Cana','2090-04-10','2090-04-09 23:58:59') is null;
 assert beditour_private.reason('Delfines en Punta Cana','2090-04-10','2090-04-09 23:59') is null and beditour_private.reason('Delfines en Punta Cana','2090-04-10','2090-04-10 12:10')='cutoff';
end $$;
set local role authenticated;
do $$begin
 begin perform public.bt_notify_dolphin('{"op":"details","ref":"fake"}');raise exception 'unexpected';exception when insufficient_privilege then null;end;
 begin perform public.bt_notify_dolphin('{"op":"accept"}');raise exception 'unexpected';exception when insufficient_privilege then null;end;
end $$;
reset role;
select count(*) hotels,sum((select count(*) from jsonb_object_keys(route->'slots'))) slots from beditour_private.dolphin_routes;
rollback;
