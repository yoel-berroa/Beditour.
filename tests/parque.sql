-- Bávaro Adventure Park. Base de pruebas o transacción con ROLLBACK; no deja reservas ni avisos.
do $t$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date+30;c text;
begin
 update bt_notify.config set active=false;
 while extract(isodow from d)<>3 loop d:=d+1;end loop;
 create temp table ok(code text,g int,solo int,s int,o text,usd int,good boolean) on commit drop;
 insert into ok values('b',2,0,3,'Punta Cana',198,true),('bz',3,1,1,'Punta Cana',447,true),('bzcs',2,0,2,'Punta Cana',338,true),('pm',2,0,1,'Punta Cana',358,true),
  ('z',11,0,1,'Bayahibe',1289,true),('s',2,0,1,'Miches',378,true),('pn',1,1,4,'Punta Cana',229,true),('mr',15,0,1,'Punta Cana',1335,true),
  ('b',2,0,3,'Punta Cana',197,false),('b',1,0,1,'Punta Cana',99,false),('b',3,2,1,'Punta Cana',357,false),('bzcs',2,0,3,'Punta Cana',338,false),('pm',2,0,2,'Punta Cana',358,false),
  ('z',2,0,2,'Bayahibe',298,false),('z',2,0,4,'Punta Cana',198,false),('pn',2,0,1,'Punta Cana',358,false),('mr',14,0,1,'Punta Cana',1246,false),('z',2,0,1,'Santo Domingo',198,false);
 declare x record;n text;begin
 for x in select * from ok loop
  select name into n from beditour_private.park_packages where code=x.code;
  begin
   insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,park_code,park_shift,park_solo,customer_name,whatsapp,email,pickup,payment_method,rate_key)
   values(gen_random_uuid(),'Adventure Park · '||n,d,x.o,0,0,0,0,0,x.usd,x.g,x.code,x.s,x.solo,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba',case when x.g=2 then 'cash' else 'online' end,'t');
   c:='ok';
  exception when raise_exception then c:=sqlerrm;end;
  if (c='ok')<>x.good then raise exception 'caso %: %',x,c;end if;
 end loop;end;
 assert beditour_private.reason('Adventure Park · Polaris de noche',d+4,now()::timestamp) is not null,'domingo sin noche';
 assert beditour_private.reason('Adventure Park · Zip Line',d+4,now()::timestamp) is null,'domingo de día';
 -- Catamarán privado: reserva directa para mañana, anticipo del 40 % y confirmación al pagarlo.
 declare r public.beditour_reservations;begin
  insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,extra_usd,group_size,park_code,park_shift,park_solo,customer_name,whatsapp,email,pickup,payment_method,rate_key)
  values(gen_random_uuid(),'Adventure Park · Catamarán privado',(now() at time zone 'America/Santo_Domingo')::date+1,'Punta Cana',0,0,0,0,0,1424,16,'mr',1,0,'Prueba Controlada','+18095550100','prueba@example.com','Hotel Prueba','online','t') returning * into r;
  assert r.availability='approved' and r.reservation_status='pending' and r.instant and r.paypal_link is not null,'directa';
  assert public.beditour_payable(r.paypal_link),'anticipo pagable';
  update public.beditour_reservations set paypal_state='creating',paypal_attempt=gen_random_uuid() where id=r.id;
  update public.beditour_reservations set paypal_state='created',paypal_order_id='PRUEBA0001' where id=r.id;
  update public.beditour_reservations set paypal_state='capturing' where id=r.id;
  update public.beditour_reservations set availability='secured',reservation_status='confirmed',paypal_state='paid',paypal_capture_id='PRUEBA',paypal_received_at=now(),paypal_received_usd=569 where id=r.id returning * into r;
  assert r.payment_status='pending' and r.total_usd-r.paypal_received_usd=855,'saldo';
 end;
 raise exception 'PARQUE_OK';
end $t$;
