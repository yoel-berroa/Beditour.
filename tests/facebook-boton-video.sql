-- Base local desechable; nunca contra producción.
begin;
do $t$
declare v uuid:=gen_random_uuid(); g uuid:=gen_random_uuid(); d record; i int;
begin
 insert into bt_social.media values(v,'video/mp4'),(g,'image/jpeg');
 insert into bt_social.drafts(platform,language,tour,source_path,caption,media_id,target_at,fingerprint,state) values
  ('facebook','es','Samaná','/samana',E'Hola\n#Samana #Beditours\nhttps://x',v,now(),'a','publishing'),('facebook','es','Buggy','/buggy','Foto',g,now(),'b','publishing'),
  ('instagram','es','Samaná','/samana','IG',v,now(),'c','publishing'),('facebook','en','General','/guia-x','Hi',v,now(),'d','publishing'),('facebook','es','Raro','/','x',v,now(),'e','publishing');
 update bt_social.drafts set state='published',published_at=now();
 assert (select count(*) from bt_social.drafts where fingerprint like 'boton:%')=2,'solo videos de Facebook con página';
 select * into d from bt_social.drafts where fingerprint like 'boton:%' and tour='Samaná';
 assert d.state='approved' and d.media_id is null and d.target_at>now()+interval '2 hours' and d.caption like '%Samaná%#Samana #Beditours%' and d.caption ~ ('/samana[?]utm_source=facebook.*bt_post='||d.id||'$'),d.caption;
 update bt_social.drafts set state='published',published_at=now() where fingerprint like 'boton:%';
 assert (select count(*) from bt_social.drafts where fingerprint like 'boton:%')=2,'no se encadena';
 for i in 0..2 loop insert into bt_social.drafts(platform,language,tour,source_path,caption,media_id,target_at,fingerprint,state) values('facebook','es','Buggy','/buggy','x',v,now(),'z'||i,'publishing');update bt_social.drafts set state='published',published_at=now()+i*interval '1 day' where fingerprint='z'||i;end loop;
 assert (select count(distinct split_part(caption,E'\n',1))=3 and bool_and(caption is not null) from bt_social.drafts where fingerprint like 'boton:%' and tour='Buggy'),'textos variados';
end $t$;
rollback;
