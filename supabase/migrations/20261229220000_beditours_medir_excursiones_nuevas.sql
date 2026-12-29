-- Las estadísticas aceptan cualquier página pública de la web, no una lista escrita a mano: una excursión nueva se mide desde el primer día (propietario, 29-dic-2026).
-- Las guías ya se aceptaban así; siguen los mismos topes diarios. Fuera quedan el panel y el pago.
do $p$ declare f text;d text;n text;
begin
 foreach f in array array['bt_growth.hit(jsonb)','bt_growth.form_step(jsonb)','bt_growth.signal(jsonb)'] loop
  d:=pg_get_functiondef(f::regprocedure);
  if regexp_count(d,'p not in\s*\([^)]*\)')<>1 then raise exception 'Función distinta: %',f;end if;
  n:=regexp_replace(d,'p not in\s*\([^)]*\)',case when f like '%form_step%' then $a$(length(p)<=90 and p ~ '^/[a-z0-9]+(-[a-z0-9]+)*$' and p not in ('/admin-reservas','/pago')) is not true$a$ else $a$(length(p)<=90 and p ~ '^/([a-z0-9]+(-[a-z0-9]+)*)?$' and p not in ('/admin-reservas','/pago')) is not true$a$ end);
  execute n;
 end loop;
end $p$;
