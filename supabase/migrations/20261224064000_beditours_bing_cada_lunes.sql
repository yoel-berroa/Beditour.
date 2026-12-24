-- Lectura de Bing fija: una por semana, desde el lunes a las 4:00 (antes de la guía); si falla, se repite al día siguiente.
do $m$
declare f text:=pg_get_functiondef('bt_notify.recover()'::regprocedure); a text:=$a$from bt_growth.keywords where checked>now()-interval '6 days')$a$;
begin
 if (length(f)-length(replace(f,a,'')))/length(a)<>1 then raise exception 'recover cambió';end if;
 execute replace(f,a,$b$from bt_growth.keywords where checked>=date_trunc('week',now() at time zone 'America/Santo_Domingo') at time zone 'America/Santo_Domingo')$b$);
end $m$;
