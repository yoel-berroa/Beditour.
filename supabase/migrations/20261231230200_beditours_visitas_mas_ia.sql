-- Aplicada el 31-dic-2026 como «beditours_visitas_mas_ia».
-- Propietario: contar también las visitas que llegan de Meta AI, Grok y DeepSeek.
do $do$
declare f text; s text; n text;
begin
 foreach f in array array['bt_growth.signal(jsonb)','bt_growth.hit(jsonb)','public.bt_notify_ai(integer,integer)'] loop
  s:=pg_get_functiondef(f::regprocedure);
  n:=replace(s,$a$'gemini','copilot'$a$,$b$'gemini','copilot','metaai','grok','deepseek'$b$);
  if n=s then raise exception 'sin cambio: %',f; end if;
  execute n;
 end loop;
end $do$;
