-- Regla de borrado de archivos de redes. Base local vacía (tests/borrado-redes.py) o transacción con rollback.
do $t$
declare r record;k uuid;
begin
 for r in select * from (values
  -- nombre, esperado, estado del archivo, origen, enviado al bot, días, publicaciones, TikTok
  ('todo confirmado',true,'ready','generated_reel',true,1,'instagram:video:published,facebook:video:published','publicado'),
  ('falta Facebook',false,'ready','generated_reel',true,30,'instagram:video:published,facebook:video:approved','publicado'),
  ('Facebook dudoso',false,'ready','generated_reel',true,30,'instagram:video:published,facebook:video:review','publicado'),
  ('TikTok falló',false,'ready','generated_reel',true,30,'instagram:video:published,facebook:video:published','error'),
  ('TikTok dudoso',false,'ready','generated_reel',true,30,'instagram:foto:published,facebook:foto:published','revisar'),
  ('TikTok sin confirmar',false,'ready','generated_graphic',true,30,'instagram:foto:published,facebook:foto:published','enviado'),
  ('TikTok nunca creado',false,'ready','generated_graphic',true,30,'instagram:foto:published,facebook:foto:published',null),
  ('historia no va a TikTok',true,'ready','generated_graphic',false,1,'instagram:historia1:published,facebook:historia1:published',null),
  ('enviado al bot sin publicar',false,'ready','generated_reel',true,30,'tiktok:-:pending',null),
  ('TikTok a mano',true,'ready','generated_reel',true,1,'tiktok:-:assisted',null),
  ('rechazado',true,'ready','generated_reel',true,1,'instagram:video:rejected,facebook:video:rejected',null),
  ('excluido por el dueño',true,'excluded','generated_reel',false,1,'instagram:video:approved',null),
  ('excluido mientras se publica',false,'excluded','generated_reel',false,1,'instagram:video:publishing',null),
  ('subido por el dueño, sin usar',false,'ready','owner',false,90,null,null),
  ('ya borrado',false,'deleted','generated_reel',true,30,'instagram:video:published','publicado')
 ) v(nombre,ok,st,org,env,dias,pubs,tt) loop
  k:=gen_random_uuid();
  insert into bt_social.media(id,path,filename,mime,bytes,tour,description,digest,origin,state,rights,automatic,sent_at,created_at) values(k,k||'.mp4','p','video/mp4',9,'General','p',md5(k::text)||md5(k::text),r.org,r.st,true,true,case when r.env then now() end,now()-make_interval(days=>r.dias));
  insert into bt_social.drafts(platform,language,tour,source_path,caption,media_id,target_at,fingerprint,state,clase,published_at)
   select split_part(x,':',1),'es','General','/','Prueba de borrado',k,now()-interval '5 hours','t:'||k||x,split_part(x,':',3),nullif(split_part(x,':',2),'-'),case when split_part(x,':',3) in('published','assisted') then now()-interval '4 hours' end from unnest(string_to_array(r.pubs,',')) x;
  if r.tt is not null then insert into bt_social.tiktok_posts(media_id,texto,estado) values(k,'p',r.tt);end if;
  if bt_social.borrable(k) is distinct from r.ok then raise exception 'Borrado: %',r.nombre;end if;
 end loop;
 raise notice 'BORRADO_REDES_OK';
end $t$;
