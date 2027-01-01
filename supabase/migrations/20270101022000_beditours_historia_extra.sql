-- Historia especial fuera del plan diario (por ejemplo, el saludo de Año Nuevo). Puede ser de video.
alter table bt_social.drafts drop constraint drafts_clase_check;
alter table bt_social.drafts add constraint drafts_clase_check check(clase=any(array['foto','video','historia1','historia2','historia3','historia4','historia5','historia6','historiaextra']));
-- Le llega por Telegram 20 minutos antes, para que la suba él a WhatsApp y TikTok a la misma hora.
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;
select pg_temp.cambia('public.beditour_social_whatsapp(uuid)',
 array['   and (d.target_at at time zone ''America/Santo_Domingo'')::date=','else d.target_at<=now() end'],
 array['   and (d.clase=''historiaextra'' and d.target_at between now()-interval ''6 hours'' and now()+interval ''20 minutes'' or d.clase<>''historiaextra'' and (d.target_at at time zone ''America/Santo_Domingo'')::date=','else d.target_at<=now() end)']);
select pg_temp.cambia('bt_social.dispatch()',array[' if not toca and (extract('],array[' toca:=toca or exists(select from bt_social.drafts d join bt_social.media m on m.id=d.media_id where d.clase=''historiaextra'' and d.platform=''instagram'' and d.state in(''approved'',''processing'') and m.state=''ready'' and m.sent_at is null and d.target_at between now() and now()+interval ''20 minutes'');
 if not toca and (extract(']);
