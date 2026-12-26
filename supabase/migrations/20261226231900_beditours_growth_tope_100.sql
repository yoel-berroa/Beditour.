-- SEO: hasta 100 consultas por ciclo, por las páginas nuevas.
do $patch$
declare d text:=pg_get_functiondef('public.beditour_growth_finish(uuid,jsonb)'::regprocedure);n text;
begin
 n:=replace(d,'not between 0 and 65','not between 0 and 100');
 if n=d then raise exception 'sin coincidencia';end if;
 execute n;
end $patch$;
