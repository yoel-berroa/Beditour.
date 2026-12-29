-- Un archivo de redes se borra solo cuando salió en todas las redes programadas, y los fallos se avisan antes (orden del propietario, 29-dic-2026).
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;

-- Facebook e Instagram confirman con «published»; TikTok, con «publicado». Lo que falta, falló o es dudoso se guarda sin fecha límite.
create function bt_social.borrable(p_media uuid) returns boolean language sql stable set search_path to '' as $f$
 with m as (select * from bt_social.media where id=p_media),
  d as (select x.* from bt_social.drafts x left join bt_social.media c on c.id=x.media_id where x.media_id=p_media or c.parent_media_id=p_media)
 select case
  when m.state not in('ready','excluded') then false
  when exists(select from d where state in('publishing','processing')) then false
  when exists(select from bt_social.tiktok_posts p where p.media_id=m.id and p.tipo='publicar' and p.estado in('listo','trabajando') and p.creado>now()-interval '1 day') then false
  when m.state='excluded' and m.origin<>'owner' then true -- el propietario lo descartó
  when exists(select from d where state not in('published','rejected') and not(platform='tiktok' and state='assisted')) then false
  when (select activo from bt_social.tiktok_config) and exists(select from d where state='published' and platform in('facebook','instagram') and coalesce(clase,'') not like 'historia%'
    and not exists(select from bt_social.tiktok_posts p where p.media_id=d.media_id and p.tipo='publicar' and p.estado='publicado')) then false
  else coalesce((select max(published_at) from d)<now()-interval '2 hours',m.origin<>'owner' and (m.sent_at is not null or m.created_at<now()-interval '7 days'))
 end from m $f$;
revoke all on function bt_social.borrable(uuid) from public,anon,authenticated;

do $p$
declare d text:=pg_get_functiondef('public.beditour_social_cleanup(uuid,text,uuid[],text)'::regprocedure);a int:=strpos(d,'  update bt_social.media m set state=''deleted''');b int:=strpos(d,'  select coalesce(jsonb_agg(');
begin
 if a=0 or b<=a then raise exception 'Limpieza distinta de la esperada';end if;
 execute left(d,a-1)||E'  update bt_social.media m set state=''deleted'',rights=false,automatic=false where m.state in(''ready'',''excluded'') and bt_social.borrable(m.id);\n'||substr(d,b);
end $p$;

-- Avisos: 25 minutos después de la hora (antes 1 hora), y dice si el sistema todavía lo está intentando.
select pg_temp.cambia('bt_social.failures()',array['else interval ''1 hour'' end and not c.paused','min(l.target_at)<now()-interval ''1 hour''','now()>=q.a+interval ''1 hour'''],
 array['else interval ''25 minutes'' end and not c.paused','min(l.target_at)<now()-interval ''25 minutes''','now()>=q.a+interval ''25 minutes''']);
select pg_temp.cambia('bt_social.failure_notice()',array['bt_social.failure_text(f.title,f.networks,f.target,f.reason,f.key)'],
 array['bt_social.failure_text(f.title,f.networks,f.target,f.reason||case when exists(select from bt_social.drafts q where q.id=any(f.ids) and q.state in(''pending'',''approved'',''processing'',''publishing'') and q.attempts<6 and q.target_at>now()-interval ''3 hours'') then E''\nEl sistema lo sigue intentando. Mira tu página antes de subirlo a mano.'' else '''' end,f.key)']);

-- TikTok: lo que no se puede repetir solo se avisa enseguida; lo que nunca llegó a enviarse también se detecta.
select pg_temp.cambia('bt_social.tiktok_seguir()',
 array['(estado=''enviado'' and creado>now()-interval ''6 hours'')',
  'estado in(''error'',''revisar'') or (estado in(''enviado'',''listo'') and creado<now()-interval ''3 hours'')',
  'not(estado=''error'' and intentos<4 and post is null and creado>now()-interval ''50 minutes'')',
  '   when v.estado in(''revisar'',''enviado'') then',
  E' end loop;\n if extract(hour'],
 array['(estado=''enviado'' and creado>now()-interval ''3 days'')',
  'estado in(''error'',''revisar'') or (estado=''cancelado'' and exists(select from bt_social.media x where x.id=media_id and x.state=''ready'')) or (estado in(''enviado'',''listo'') and creado<now()-interval ''45 minutes'')',
  'not(estado=''error'' and intentos<4 and post is null and coalesce(resultado->>''paso'','''') in(''red'',''cuenta'',''canales'',''subida'',''archivo'') and creado>now()-interval ''25 minutes'')',
  E'   when v.estado=''cancelado'' then ''Las publicaciones estaban en pausa cuando le tocaba salir.''\n   when v.estado in(''revisar'',''enviado'') then',
  E' end loop;\n -- Salió en Instagram o Facebook y el envío a TikTok no llegó a crearse.\n if (select activo from bt_social.tiktok_config) then\n  for k in select distinct d.media_id::text from bt_social.drafts d join bt_social.media x on x.id=d.media_id and x.state=''ready'' where d.state=''published'' and d.platform in(''facebook'',''instagram'') and coalesce(d.clase,'''') not like ''historia%'' and d.published_at between now()-interval ''3 days'' and now()-interval ''5 minutes'' and not exists(select from bt_social.tiktok_posts p where p.media_id=d.media_id) loop\n   m:=bt_social.tiktok_enviar(k::uuid);\n   if m=''archivo_no_disponible'' and not exists(select from bt_notify.rate_notices r where r.kind=''redes:''||left(md5(''tiktok:''||k),12) and (r.sent is not null or r.made>now()-interval ''10 minutes'')) then\n    perform bt_notify.owner_notice(''redes:''||left(md5(''tiktok:''||k),12),E''⚠️ NO SE PUDO SUBIR A TIKTOK\\n\\n''||coalesce((select filename from bt_social.media where id=k::uuid),''Publicación'')||E''\\n\\nMotivo: el archivo no tiene permiso o su formato no sirve para TikTok.\\n\\nPara arreglarlo, pásale este mensaje a Claude.'');\n   end if;\n  end loop;\n end if;\n if extract(hour']);
