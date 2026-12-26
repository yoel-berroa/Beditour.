-- Una prueba privada de Instagram que se queda «pending» (Meta seguía procesando) no es un fallo, pero bloqueaba todos los videos en Instagram.
-- 1) Vale el último resultado concluyente (passed/failed); un «failed» sigue bloqueando.
-- 2) Si el último resultado no es bueno, la prueba se repite cada 24 horas en vez de esperar 25 días. Autorizado por el propietario el 26-dic-2026.
create or replace function bt_social.qa_passed(test_name text)
 returns boolean language sql stable set search_path to ''
as $function$
 select coalesce((select t->>'status'='passed' from bt_social.runs r cross join lateral jsonb_array_elements(coalesce(r.result->'tests','[]'::jsonb)) t where r.finished>=now()-interval '30 days' and t->>'test'=test_name and t->>'status' in ('passed','failed') order by r.finished desc,(t->>'status'='passed') asc limit 1),false)
$function$;
do $$
declare d text; a text:='and t->>''test''=n.test and t->>''status''=''passed'')';
begin
 select pg_get_functiondef('public.beditour_social_qa_due'::regproc) into d;
 if position(a in d)=0 then raise exception 'La comprobación no está donde se esperaba'; end if;
 execute replace(d,a,a||' and bt_social.qa_passed(n.test)');
end $$;
