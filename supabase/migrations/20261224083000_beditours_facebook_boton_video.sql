-- Los videos de Facebook no admiten botón: unas tres horas después sale la foto de la excursión con «Reservar».
create function bt_social.video_button() returns trigger language plpgsql security definer set search_path to '' as $f$
declare k uuid:=gen_random_uuid(); v int:=mod(new.published_at::date-date '2026-01-01',3)+1; es boolean:=new.language='es'; general boolean:=new.tour='General'; body text; tags text:=substring(new.caption from '#[^\n]+');
begin
 if exists(select from bt_social.media m where m.id=new.media_id and m.mime='video/mp4') and new.source_path ~ '^/[a-z0-9-]+$' then
  body:=case when general and es then 'La respuesta completa está en nuestra guía 👇 Léela y elige tu excursión en Beditours.com.'
   when general then 'The full answer is in our guide 👇 Read it and choose your tour at Beditours.com.'
   when es then (array['¿Te gustó el video de hoy? 😍 Reserva '||new.tour||' con el botón de abajo 👇','Tu próxima aventura: '||new.tour||' 🌴 Mira los precios, qué incluye y las fechas, y reserva aquí 👇','¿Quién se apunta? 🙌 '||new.tour||' se reserva en unos minutos desde nuestra página 👇'])[v]
   else (array['Did you like today’s video? 😍 Book '||new.tour||' with the button below 👇','Your next adventure: '||new.tour||' 🌴 See prices, what’s included and dates, and book here 👇','Who’s in? 🙌 Book '||new.tour||' in a few minutes on our website 👇'])[v] end;
  insert into bt_social.drafts(id,platform,language,tour,source_path,caption,target_at,fingerprint,state,approved_at)
  values(k,'facebook',new.language,new.tour,new.source_path,body||coalesce(E'\n'||tags,'')||E'\nhttps://beditours.com'||new.source_path||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post='||k,
   new.published_at+interval '2 hours 50 minutes','boton:'||new.id,'approved',now()) on conflict do nothing;
 end if;
 return new;
exception when others then raise warning 'video_button: %',sqlerrm;return new;
end $f$;
revoke all on function bt_social.video_button() from public,anon,authenticated;
create trigger bt_video_button after update of state on bt_social.drafts for each row
 when (new.platform='facebook' and new.state='published' and old.state is distinct from 'published' and new.published_at is not null) execute function bt_social.video_button();

-- La foto con botón no espera las 18 horas entre publicaciones ni retrasa la del día siguiente.
do $m$
declare f text:=pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure);
 a text:='and not exists(select from bt_social.drafts z where z.platform=d0.platform and z.state=''published'' and z.published_at>now()-interval ''18 hours'')';
begin
 if (length(f)-length(replace(f,a,'')))/length(a)<>1 then raise exception 'delivery cambió';end if;
 execute replace(f,a,'and (d0.fingerprint like ''boton:%'' or not exists(select from bt_social.drafts z where z.platform=d0.platform and z.state=''published'' and z.fingerprint not like ''boton:%'' and z.published_at>now()-interval ''18 hours''))');
end $m$;
