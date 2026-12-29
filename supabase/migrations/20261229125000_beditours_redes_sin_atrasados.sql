-- Lo atrasado no le quita el sitio a lo de hoy: foto y video caducan a las 12 horas, y no se crean imágenes para fechas pasadas.
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;
select pg_temp.cambia('public.beditour_social_delivery(uuid,text,jsonb)',array['and (d0.clase is null or d0.clase not like ''historia%'' or d0.target_at>now()-interval ''3 hours'')'],
 array['and (d0.clase is null or d0.target_at>now()-case when d0.clase like ''historia%'' then interval ''3 hours'' else interval ''12 hours'' end)']);
select pg_temp.cambia('public.beditour_social_editorial(uuid,text,jsonb)',array['d0.state in (''pending'',''approved'') and d0.media_id is null)'],array['d0.state in (''pending'',''approved'') and d0.media_id is null and (d0.clase is null or d0.target_at>now()-interval ''3 hours'') and d0.target_at>now()-interval ''2 days'')']);
update bt_social.drafts set state='rejected',last_error='Atrasada: no salió en su día' where clase='foto' and state='pending' and target_at<timestamptz '2026-12-29 00:00-04';
