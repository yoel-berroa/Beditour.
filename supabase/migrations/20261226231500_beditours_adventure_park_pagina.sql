-- Página de Bávaro Adventure Park (Full Access): estadísticas y revisión diaria. El catamarán privado exige aceptar la política de las privadas.
do $patch$
declare x record; d text; n text;
begin
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','''/catamaran-privado-punta-cana''','''/catamaran-privado-punta-cana'',''/bavaro-adventure-park-punta-cana'''),
  ('bt_growth.hit(jsonb)','''/catamaran-privado-punta-cana''','''/catamaran-privado-punta-cana'',''/bavaro-adventure-park-punta-cana'''),
  ('bt_growth.signal(jsonb)','''/catamaran-privado-punta-cana'')','''/catamaran-privado-punta-cana'',''/bavaro-adventure-park-punta-cana'')'),
  ('bt_growth.signal(jsonb)','r.park_code in (''mr'',''mp'') else false','r.park_code in (''mr'',''mp'') when ''/bavaro-adventure-park-punta-cana'' then r.park_code in (''bzcs'',''pzcs'') else false'),
  ('bt_notify.booking_launch(date)','''catamaran-privado-punta-cana'',','''catamaran-privado-punta-cana'',''bavaro-adventure-park-punta-cana'','),
  ('bt_notify.booking_launch(date)','"park_code":"mr",','"park_code":"mr","policy_accepted":true,')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
