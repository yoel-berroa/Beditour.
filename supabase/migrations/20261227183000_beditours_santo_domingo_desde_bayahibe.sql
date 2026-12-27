-- Santo Domingo desde Bayahíbe tiene su propia página (orden del propietario, 27-dic-2026). El precio y el taxi no cambian; solo estadísticas y revisión diaria.
do $patch$
declare x record; d text; n text; p text:='''/santo-domingo-desde-bayahibe'',';
begin
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','p not in (''/saona-vip-desde-bayahibe'',','p not in ('||p||'''/saona-vip-desde-bayahibe'','),
  ('bt_growth.hit(jsonb)','(''/'',''/guias'',','(''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','p not in (''/'',''/guias'',','p not in (''/'',''/guias'','||p),
  ('bt_growth.signal(jsonb)','when ''/santo-domingo'' then ''Santo Domingo''','when ''/santo-domingo'' then ''Santo Domingo'' when ''/santo-domingo-desde-bayahibe'' then ''Santo Domingo'''),
  ('bt_notify.booking_launch(date)','''saona-vip-desde-bayahibe'',','''saona-vip-desde-bayahibe'',''santo-domingo-desde-bayahibe'',')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
