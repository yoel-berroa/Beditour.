-- TikTok recibe lo mismo que Instagram y Facebook: videos y fotos (orden del propietario, 28-dic-2026).
alter table bt_social.tiktok_posts drop constraint if exists tiktok_posts_tipo_check;
alter table bt_social.tiktok_posts add constraint tiktok_posts_tipo_check check(tipo in('publicar','consulta','prueba'));
do $p$ declare d text;n text; begin
 d:=pg_get_functiondef('bt_social.tiktok_enviar(uuid,boolean)'::regprocedure);n:=replace(replace(d,'mime=''video/mp4''','mime in(''video/mp4'',''video/quicktime'',''image/jpeg'',''image/png'',''image/webp'')'),'video_no_disponible','archivo_no_disponible');if n=d then raise exception 'a';end if;execute n;
 d:=pg_get_functiondef('bt_social.tiktok_al_publicar()'::regprocedure);n:=replace(d,' and exists(select from bt_social.media where id=new.media_id and mime=''video/mp4'')','');if n=d then raise exception 'b';end if;execute n;
 d:=pg_get_functiondef('bt_social.tiktok_seguir()'::regprocedure);n:=replace(replace(d,'un video no salió','una publicación no salió'),'''Video''','''Publicación''');if n=d then raise exception 'c';end if;execute n;
 d:=pg_get_functiondef('public.beditour_tiktok(jsonb)'::regprocedure);n:=replace(d,'v.estado=''trabajando'' and exists(select from bt_social.media where id=v.media_id and state=''ready'' and rights)','v.estado=''trabajando'' and (v.tipo=''prueba'' or exists(select from bt_social.media where id=v.media_id and state=''ready'' and rights))');if n=d then raise exception 'd';end if;execute n;
end $p$;
