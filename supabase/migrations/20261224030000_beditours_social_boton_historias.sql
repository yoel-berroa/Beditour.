-- La entrega indica la página de la excursión y el origen del archivo, para el botón de Facebook y la historia.
do $m$
declare f text:=pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure); old text:=$a$'mime',m.mime,'attempts'$a$;
begin
 if (length(f)-length(replace(f,old,'')))/length(old)<>1 then raise exception 'delivery cambió';end if;
 execute replace(f,old,$a$'mime',m.mime,'origin',m.origin,'route',d.source_path,'attempts'$a$);
end $m$;
