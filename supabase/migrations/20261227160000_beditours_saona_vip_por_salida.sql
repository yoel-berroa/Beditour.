-- Isla Saona VIP por lugar de salida (orden del propietario, 27-dic-2026). Desde Santo Domingo con recogida: US$145 / US$70 y mínimo 6
-- pasajeros de pago; por su cuenta al muelle, el precio normal (US$105 / US$70) desde 1 persona. Punta Cana y Bayahíbe no cambian.
do $patch$
declare x record; d text; n text; p text:='''/saona-vip-desde-bayahibe'',''/saona-vip-desde-santo-domingo'',';
begin
 select pg_get_constraintdef(oid) into d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_pricing';
 n:=replace(d,'WHEN (excursion = ''Saona Vip 4 playas''::text) THEN ((origin',
  'WHEN ((excursion = ''Saona Vip 4 playas''::text) AND (origin = ''Santo Domingo''::text)) THEN ((extra_usd = 0) AND (child_rate_usd = 70) AND (((adults + children) + infants) <= 999) AND CASE WHEN (transport IS DISTINCT FROM ''own''::text) THEN (((adults + children) >= 6) AND (adult_rate_usd = 145)) ELSE (adult_rate_usd = 105) END) WHEN (excursion = ''Saona Vip 4 playas''::text) THEN ((origin');
 if n=d then raise exception 'sin coincidencia: precios';end if;
 alter table public.beditour_reservations drop constraint beditour_pricing;
 execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','p not in (''/isla-catalina-desde-santo-domingo'',','p not in ('||p||'''/isla-catalina-desde-santo-domingo'','),
  ('bt_growth.hit(jsonb)','(''/'',''/guias'',','(''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','p not in (''/'',''/guias'',','p not in (''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','when ''/saona-vip-4-playas'' then ''Saona Vip 4 playas''','when ''/saona-vip-4-playas'' then ''Saona Vip 4 playas'' when ''/saona-vip-desde-bayahibe'' then ''Saona Vip 4 playas'' when ''/saona-vip-desde-santo-domingo'' then ''Saona Vip 4 playas'''),
  ('bt_notify.booking_launch(date)','''isla-catalina-desde-santo-domingo'',','''isla-catalina-desde-santo-domingo'',''saona-vip-desde-bayahibe'',''saona-vip-desde-santo-domingo'','),
  ('bt_notify.booking_launch(date)','  (''Isla Catalina'',''Isla Catalina'',','  (''Saona VIP desde Santo Domingo'',''Saona Vip 4 playas'',p||''{"tour":"saona-vip-4-playas","origin":"Santo Domingo","adults":6}''),'||chr(10)||'  (''Isla Catalina'',''Isla Catalina'',')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
