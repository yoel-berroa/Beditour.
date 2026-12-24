-- La entrega indica el idioma, para la frase del enlace del perfil en Instagram.
do $m$
declare f text:=pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure); old text:=$a$'route',d.source_path,$a$;
begin
 if (length(f)-length(replace(f,old,'')))/length(old)<>1 then raise exception 'delivery cambió';end if;
 execute replace(f,old,old||$a$'language',d.language,$a$);
end $m$;
