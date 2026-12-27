-- Isla Catalina desde Santo Domingo (orden del propietario, 27-dic-2026): mismas reglas que Saona desde Santo Domingo.
-- Con recogida, US$95 / US$65 y mínimo 6 pasajeros de pago; por su cuenta al muelle, US$65 / US$45 desde 1 persona.
do $patch$
declare x record; d text; n text; p text:='''/isla-catalina-desde-santo-domingo'',';
begin
 select pg_get_constraintdef(oid) into d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_pricing';
 n:=replace(d,'WHEN (excursion = ANY (ARRAY[''Isla Catalina''::text, ''Santo Domingo''::text]))',
  'WHEN ((excursion = ''Isla Catalina''::text) AND (origin = ''Santo Domingo''::text)) THEN ((extra_usd = 0) AND CASE WHEN (transport IS DISTINCT FROM ''own''::text) THEN (((adults + children) >= 6) AND (adult_rate_usd = 95) AND (child_rate_usd = 65)) ELSE ((adult_rate_usd = 65) AND (child_rate_usd = 45)) END) WHEN (excursion = ANY (ARRAY[''Isla Catalina''::text, ''Santo Domingo''::text]))');
 if n=d then raise exception 'sin coincidencia: precios';end if;
 alter table public.beditour_reservations drop constraint beditour_pricing;
 execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','p not in (''/isla-saona-desde-santo-domingo'',','p not in ('||p||'''/isla-saona-desde-santo-domingo'','),
  ('bt_growth.hit(jsonb)','(''/'',''/guias'',','(''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','p not in (''/'',''/guias'',','p not in (''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','when ''/isla-catalina-desde-bayahibe'' then ''Isla Catalina''','when ''/isla-catalina-desde-bayahibe'' then ''Isla Catalina'' when ''/isla-catalina-desde-santo-domingo'' then ''Isla Catalina'''),
  ('bt_notify.booking_launch(date)','''isla-catalina-desde-bayahibe'',','''isla-catalina-desde-bayahibe'',''isla-catalina-desde-santo-domingo'','),
  ('bt_notify.booking_launch(date)','  (''Santo Domingo con tarjeta'',','  (''Isla Catalina desde Santo Domingo'',''Isla Catalina'',p||''{"tour":"isla-catalina","origin":"Santo Domingo","adults":6}''),'||chr(10)||'  (''Santo Domingo con tarjeta'',')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
