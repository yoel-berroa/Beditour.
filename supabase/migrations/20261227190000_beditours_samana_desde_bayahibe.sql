-- Samaná desde Bayahíbe (orden del propietario, 27-dic-2026): mismo precio, más transporte de US$160 por cada 10 pasajeros de pago (sin contar 0 a 3 años), sin mínimo. Página propia.
do $patch$
declare x record; d text; n text; p text:='''/samana-desde-bayahibe'',';
begin
 d:=pg_get_constraintdef((select oid from pg_constraint where conname='beditour_pricing' and conrelid='public.beditour_reservations'::regclass));
 n:=replace(d,'WHEN (excursion = ''Samaná''::text) THEN ((origin = ''Punta Cana''::text) AND (extra_usd = 0) AND',
  'WHEN (excursion = ''Samaná''::text) THEN ((origin = ANY (ARRAY[''Punta Cana''::text, ''Bayahibe''::text])) AND (extra_usd = CASE WHEN (origin = ''Bayahibe''::text) THEN ((((adults + children) + 9) / 10) * 160) ELSE 0 END) AND');
 if n=d then raise exception 'sin coincidencia: precio de Samaná';end if;
 alter table public.beditour_reservations drop constraint beditour_pricing;
 execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','p not in (''/santo-domingo-desde-bayahibe'',','p not in ('||p||'''/santo-domingo-desde-bayahibe'','),
  ('bt_growth.hit(jsonb)','(''/'',''/guias'',','(''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','p not in (''/'',''/guias'',','p not in (''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','when ''/samana'' then ''Samaná''','when ''/samana'' then ''Samaná'' when ''/samana-desde-bayahibe'' then ''Samaná'''),
  ('bt_notify.booking_launch(date)','''santo-domingo-desde-bayahibe'',','''santo-domingo-desde-bayahibe'',''samana-desde-bayahibe'','),
  ('bt_notify.booking_launch(date)',E'  (''Samaná'',''Samaná'',p||''{"tour":"samana"}''),',E'  (''Samaná'',''Samaná'',p||''{"tour":"samana"}''),\n  (''Samaná desde Bayahibe'',''Samaná'',p||''{"tour":"samana","origin":"Bayahibe"}''),')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
