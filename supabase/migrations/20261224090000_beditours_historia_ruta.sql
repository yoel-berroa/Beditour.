-- Al terminar una imagen se devuelve la página del tema, para el enlace de la historia de Instagram.
do $m$
declare f text:=pg_get_functiondef('public.beditour_social_editorial(uuid,text,jsonb)'::regprocedure); a text:='return jsonb_build_object(''ok'',true,''origin'',origin_kind,''bytes'',sz,';
begin
 if (length(f)-length(replace(f,a,'')))/length(a)<>1 then raise exception 'editorial cambió';end if;
 execute replace(f,a,a||'''route'',t.route,');
end $m$;
