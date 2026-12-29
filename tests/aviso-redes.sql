-- Aviso de publicaciones que no salen. Lo ejecuta tests/aviso-redes.py en una base local vacía; nunca en la real.
do $t$
declare n int;r record;x timestamptz:=now()-interval '5 hours';v uuid:=gen_random_uuid();w uuid:=gen_random_uuid();c1 int;c2 int;
begin
 select count(*) into n from bt_social.failures() f where f.key not like 'dia:%';if n<>0 then raise exception 'aviso falso: %',n;end if;
 insert into bt_social.creative_jobs(job_key,topic,language,format,state,error,attempts) values('t:foto','family','es','graphic','error','quota_full',2);
 insert into bt_social.drafts(platform,language,tour,source_path,caption,target_at,fingerprint,topic_code,creative_key,state) select p,'es','General','/','Prueba de foto',x,'t:'||p,'family','t:foto','pending' from unnest(array['facebook','instagram','tiktok']) p;
 insert into bt_social.media(id,path,filename,mime,bytes,tour,digest,rights,automatic,state,origin) values(v,v||'.mp4','Video de prueba','video/mp4',9,'General','t1',true,true,'ready','generated_reel'),(w,w||'.mp4','Video viejo','video/mp4',9,'General','t2',false,false,'excluded','generated_reel');
 insert into bt_social.drafts(platform,language,tour,source_path,caption,target_at,fingerprint,media_id,state,last_error) values
  ('instagram','es','General','/','Prueba de video',now()-interval '20 minutes','t:v:ig',v,'review','Resultado no confirmado; revisar antes de reintentar [container_not_ready]'),
  ('facebook','es','General','/','Reemplazado',x,'t:w:fb',w,'approved',null),
  ('facebook','es','General','/','Rechazado',x,'t:r:fb',v,'rejected',null),
  ('facebook','es','General','/','Todavía a tiempo',now()-interval '1 hour','t:s:fb',v,'approved',null),
  ('facebook','es','General','/','Mañana',now()+interval '1 day','t:m:fb',v,'approved',null);
 select count(*) into n from bt_social.failures() f where f.key not like 'dia:%';if n<>2 then raise exception 'fallos esperados 2, hay %',n;end if;
 select * into strict r from bt_social.failures() f where f.key like 'family:%';
 if r.networks<>array['Facebook','Instagram'] or r.reason not like 'El espacio de fotos%' or cardinality(r.ids)<>2 then raise exception 'foto: %',r;end if;
 select * into strict r from bt_social.failures() f where f.title='Video de prueba';
 if r.networks<>array['Instagram'] or r.reason<>'Instagram no pudo procesar el video o la foto.' then raise exception 'video: %',r;end if;
 if bt_social.failure_reason('x [400/190]',null) not like '%venció%' or bt_social.failure_reason('x [sin respuesta]',null) is null then raise exception 'motivos';end if;
 -- Con hora y redes: el video diario que no salió en ninguna tampoco llegó a TikTok.
 insert into bt_social.drafts(platform,language,tour,source_path,caption,target_at,fingerprint,media_id,state,clase) select p,'es','General','/','x',now()-interval '2 hours','t:d:'||p,v,'approved','video' from unnest(array['facebook','instagram']) p;
 select * into strict r from bt_social.failures() f where f.key like 'video:%';
 if r.networks<>array['Facebook','Instagram','TikTok'] or r.title not like 'Video de la%' or bt_social.failure_text(r.title,r.networks,r.target,r.reason,r.key) not like '%NO SE PUDO SUBIR A FACEBOOK, INSTAGRAM, TIKTOK%' then raise exception 'diario: %',r;end if;
 delete from bt_social.drafts where fingerprint like 't:d:%';
 -- No repite: el segundo paso no crea avisos nuevos.
 select count(*) into c1 from bt_notify.rate_notices;perform bt_social.failure_notice();perform bt_social.failure_notice();select count(*) into c2 from bt_notify.rate_notices;
 if extract(hour from now() at time zone 'America/Santo_Domingo') between 7 and 21 and c2-c1<2 then raise exception 'avisos %',c2-c1;end if;
 perform bt_social.failure_notice();select count(*) into n from bt_notify.rate_notices;if n<>c2 then raise exception 'aviso repetido';end if;
 -- Programa parado.
 update bt_social.runs set finished=now()-interval '5 hours';if not exists(select from bt_social.failures() f where f.key like 'programa:%') then raise exception 'programa';end if;update bt_social.runs set finished=now();
 -- En pausa no avisa de lo que no salió a su hora.
 update bt_social.config set paused=true;select count(*) into n from bt_social.failures();if n<>1 then raise exception 'pausa: %',n;end if;
 raise notice 'AVISO_REDES_OK';
end $t$;
