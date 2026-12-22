-- Videos del propietario: al autorizar uso automático se publican tal cual (con su sonido original) en Instagram y Facebook.
create or replace function bt_social.owner_video_drafts() returns trigger language plpgsql set search_path='' as $$
declare p text; cap text;
begin
 if new.origin='owner' and new.mime='video/mp4' then
  if new.automatic and new.rights and new.state='ready' and not (old.automatic and old.rights) then
   cap:=left(coalesce(nullif(btrim(new.description),''),'Así se viven nuestras excursiones en República Dominicana. #RepublicaDominicana #Beditours'),1800)
     ||E'\n\nReserva en beditours.com\nWhatsApp +1 829 977 2410';
   foreach p in array array['instagram','facebook'] loop
    insert into bt_social.drafts(platform,language,tour,source_path,caption,media_id,target_at,fingerprint,state,approved_at)
     values(p,'es',new.tour,'/',cap,new.id,now(),'owner-video:'||new.id||':'||p,'approved',now())
     on conflict (fingerprint) do update set state='approved',target_at=now(),approved_at=now()
      where bt_social.drafts.state='rejected' and bt_social.drafts.published_at is null;
   end loop;
  elsif not (new.automatic and new.rights) then
   update bt_social.drafts set state='rejected' where media_id=new.id and state='approved' and fingerprint like 'owner-video:%';
  end if;
 end if;
 return new;
end $$;
revoke all on function bt_social.owner_video_drafts() from public,anon,authenticated;
drop trigger if exists owner_video_drafts on bt_social.media;
create trigger owner_video_drafts after update of rights,automatic on bt_social.media for each row execute function bt_social.owner_video_drafts();

-- Facebook admite video solo después de una prueba privada vigente.
do $migration$
declare f text; a text:='(d0.media_id is null or x.mime in (''image/jpeg'',''image/png'')) and bt_social.qa_passed(''facebook_private_photo_upload'')';
begin
 f:=pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure);
 if position(a in f)=0 then raise exception 'Delivery gate changed; inspect before modifying';end if;
 f:=replace(f,a,'(('||a||') or (x.mime=''video/mp4'' and bt_social.qa_passed(''facebook_private_video_upload'')))');
 execute f;
 f:=pg_get_functiondef('public.beditour_social_qa_due(uuid)'::regprocedure);
 a:='''instagram_private_video_container'']';
 if position(a in f)=0 then raise exception 'QA schedule changed; inspect before modifying';end if;
 execute replace(f,a,'''instagram_private_video_container'',''facebook_private_video_upload'']');
end $migration$;
