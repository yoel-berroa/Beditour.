-- Páginas por lugar de salida (Saona desde Santo Domingo y Bayahíbe, Catalina desde Bayahíbe): estadísticas y revisión diaria.
-- La reserva sigue siendo «Isla Saona» o «Isla Catalina»; solo cambia la página de entrada.
do $patch$
declare x record; d text; n text; nuevas text:='''/isla-saona-desde-santo-domingo'',''/isla-saona-desde-bayahibe'',''/isla-catalina-desde-bayahibe'',';
begin
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','p not in (''/isla-saona'',','p not in ('||nuevas||'''/isla-saona'','),
  ('bt_growth.hit(jsonb)','(''/'',''/guias'',','(''/'',''/guias'','||nuevas),
  ('bt_growth.signal(jsonb)','p not in (''/'',''/guias'',','p not in (''/'',''/guias'','||nuevas),
  ('bt_growth.signal(jsonb)','when ''/isla-saona'' then ''Isla Saona'' when ''/isla-catalina'' then ''Isla Catalina''','when ''/isla-saona'' then ''Isla Saona'' when ''/isla-saona-desde-santo-domingo'' then ''Isla Saona'' when ''/isla-saona-desde-bayahibe'' then ''Isla Saona'' when ''/isla-catalina'' then ''Isla Catalina'' when ''/isla-catalina-desde-bayahibe'' then ''Isla Catalina'''),
  ('bt_notify.booking_launch(date)','unnest(array[''isla-saona'',','unnest(array[''isla-saona'',''isla-saona-desde-santo-domingo'',''isla-saona-desde-bayahibe'',''isla-catalina-desde-bayahibe'',')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
