-- El cliente elige pasaporte, cédula o licencia; se guarda el tipo, nunca el número ni la foto.
do $do$
declare s text:=pg_get_functiondef('public.beditour_identity(jsonb)'::regprocedure); a text:='agreed=jsonb_build_object(''at'',now(),';
begin
 if position(a in s)=0 then raise exception 'beditour_identity changed; inspect before modifying';end if;
 execute replace(s,a,a||'''document'',case when p->>''document'' in (''passport'',''id'',''license'') then p->>''document'' end,');
end $do$;
