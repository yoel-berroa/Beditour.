-- Las guías nuevas se miden sin editar la lista: se acepta cualquier /guia-... con formato válido.
do $do$
declare src text:=pg_get_functiondef('bt_growth.signal(jsonb)'::regprocedure); neu text;
begin
 neu:=replace(src,'or p is null or p not in (''/'',','or p is null or (length(p)<=90 and p ~ ''^/guia-[a-z0-9]+(-[a-z0-9]+)*$'') is not true and p not in (''/'',');
 if neu=src or position('/buggy'',' in neu)=0 then raise exception 'definición inesperada'; end if;
 execute neu;
end $do$;
