-- Una página por programa de delfines (orden del propietario, 28-dic-2026). El precio y la reserva no cambian; solo estadísticas y el nombre oficial Royal Excellence en el texto del chofer.
do $patch$
declare x record; d text; n text; p text:='''/delfines-funtastic-punta-cana'',''/delfines-explorer-punta-cana'',''/delfines-royal-excellence-punta-cana'',';
begin
 for x in select * from (values
  ('bt_growth.form_step(jsonb)','p not in (','p not in ('||p),
  ('bt_growth.hit(jsonb)','(''/'',','(''/'','||p),
  ('bt_growth.signal(jsonb)','p not in (''/'',','p not in (''/'','||p),
  ('bt_growth.signal(jsonb)','when ''/delfines-punta-cana'' then ''Delfines en Punta Cana''','when ''/delfines-punta-cana'' then ''Delfines en Punta Cana'' when ''/delfines-funtastic-punta-cana'' then ''Delfines en Punta Cana'' when ''/delfines-explorer-punta-cana'' then ''Delfines en Punta Cana'' when ''/delfines-royal-excellence-punta-cana'' then ''Delfines en Punta Cana'''),
  ('public.bt_notify_driver(jsonb)','''Excellen''','''Royal Excellence''')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  if (length(n)-length(d))<>length(x.b)-length(x.a) then raise exception 'más de una coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
