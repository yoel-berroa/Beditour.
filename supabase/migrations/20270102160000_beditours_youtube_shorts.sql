-- El video diario de las 7:30 p. m. sale también en YouTube Shorts (propietario, 2-ene-2027), igual que en TikTok: al publicarse en Instagram o Facebook.
-- YouTube acepta unas 8 subidas en 24 horas: una queda reservada para el Short y los explicativos usan como máximo siete.
create table bt_social.youtube_config(id integer primary key default 1 check(id=1),cortos boolean not null default true,desde timestamptz not null default now());
alter table bt_social.youtube_config enable row level security;
revoke all on bt_social.youtube_config from public,anon,authenticated;
insert into bt_social.youtube_config default values;

alter table bt_social.youtube_videos add column media_id uuid unique references bt_social.media(id),add column intentos integer not null default 0;
do $$ declare c text;begin
 select conname into c from pg_constraint where conrelid='bt_social.youtube_videos'::regclass and pg_get_constraintdef(oid) like 'CHECK ((archivo ~%';
 execute format('alter table bt_social.youtube_videos drop constraint %I',c);
end $$;
alter table bt_social.youtube_videos add constraint youtube_videos_archivo_check check(
 (media_id is null and archivo ~ '^https://raw\.githubusercontent\.com/yoel-berroa/Beditour\./videos-youtube/[A-Za-z0-9._-]+\.mp4$')
 or (media_id is not null and archivo ~ '^beditours-originals/[0-9a-f-]{36}\.mp4$'));

-- Título: la primera frase del texto, sin figuritas, y la excursión si no la nombra.
create function bt_social.corto_titulo(p_texto text,p_tour text,p_idioma text) returns text language plpgsql immutable set search_path to '' as $f$
declare t text:=regexp_replace(split_part(coalesce(p_texto,''),E'\n',1),'^[^[:alnum:]¿¡]+','');q text;
begin
 t:=regexp_replace(t,'[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D].*$','');
 t:=translate(trim(regexp_replace(trim(t),'\.(\s.*)?$','')),'<>','');
 q:=case when p_idioma='es' and coalesce(p_tour,'General')<>'General' and position(lower(p_tour) in lower(t))=0 then p_tour else 'Beditours' end;
 if char_length(t)<5 then t:=case when p_idioma='es' then 'Excursiones en Punta Cana' else 'Punta Cana excursions' end;end if;
 return left(t,90-char_length(q))||' | '||q;
end $f$;

create or replace function bt_social.youtube_subir(p_clave text) returns text language plpgsql set search_path to '' as $f$
declare t uuid:=gen_random_uuid();
begin
 if not exists(select from vault.secrets where name='youtube_refresh_token') then return 'sin_permiso'; end if;
 perform pg_advisory_xact_lock(19261228);
 -- Un explicativo nuevo no puede quitarle su sitio al Short del día.
 if (select cortos from bt_social.youtube_config) and exists(select from bt_social.youtube_videos where clave=p_clave and media_id is null and youtube_id is null)
  and (select count(*) from bt_social.youtube_videos where media_id is null and clave<>p_clave and ((empezo>now()-interval '24 hours' and estado in('subido','subiendo','revisar') and not coalesce(resultado,'{}') ? 'visibilidad') or (estado='listo' and boleto is not null and youtube_id is null)))>=7 then return 'cupo_del_dia'; end if;
 update bt_social.youtube_videos set estado='listo',boleto=t,resultado=null,intentos=intentos+1 where clave=p_clave and estado in('listo','error');
 if not found then return 'no_disponible'; end if;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/youtube',headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('ticket',t),timeout_milliseconds:=20000);
 return 'en_marcha';
end $f$;

create function bt_social.youtube_corto(p_media uuid) returns text language plpgsql set search_path to '' as $f$
declare d record;k text;
begin
 select x.*,m.path into d from bt_social.drafts x join bt_social.media m on m.id=x.media_id where x.media_id=p_media and x.clase='video' and x.platform in('instagram','facebook') and m.mime='video/mp4' and m.state='ready' and m.rights order by x.platform desc limit 1;
 if not found then return 'archivo_no_disponible'; end if;
 k:='short-'||(d.target_at at time zone 'America/Santo_Domingo')::date||'-'||left(p_media::text,8);
 insert into bt_social.youtube_videos(clave,archivo,titulo,descripcion,idioma,visibilidad,media_id)
  values(k,'beditours-originals/'||d.path,bt_social.corto_titulo(d.caption,d.tour,d.language),translate(bt_social.tiktok_texto(d.caption),'<>','')||' #Shorts',d.language,'public',p_media) on conflict do nothing;
 if not found then return 'ya_enviado'; end if;
 return bt_social.youtube_subir(k);
end $f$;

create function bt_social.youtube_al_publicar() returns trigger language plpgsql set search_path to '' as $f$
begin
 if (select cortos from bt_social.youtube_config) then
  begin perform bt_social.youtube_corto(new.media_id);exception when others then raise warning 'youtube: %',sqlerrm;end;
 end if;
 return null;
end $f$;
create trigger youtube_al_publicar after update of state on bt_social.drafts for each row
 when (new.state='published' and old.state is distinct from new.state and new.platform in('instagram','facebook') and new.clase='video' and new.media_id is not null) execute function bt_social.youtube_al_publicar();

-- Reintentos: tope del canal, cada diez minutos hasta tres horas; otros fallos pasajeros, cuatro veces. Nunca repite uno que pudo haber llegado.
create function bt_social.youtube_seguir() returns void language plpgsql set search_path to '' as $f$
declare v record;k text;
begin
 if not (select cortos from bt_social.youtube_config) then return; end if;
 update bt_social.youtube_videos set estado='revisar',boleto=null,termino=now(),resultado='{"paso":"cortado"}' where media_id is not null and estado='subiendo' and empezo<now()-interval '10 minutes';
 for v in select * from bt_social.youtube_videos where media_id is not null and youtube_id is null and creado>now()-interval '3 hours'
   and ((estado='listo' and creado<now()-interval '5 minutes' and intentos<8) or (estado='error' and (resultado->>'motivo' in('uploadLimitExceeded','quotaExceeded','rateLimitExceeded') or intentos<4))) loop
  perform bt_social.youtube_subir(v.clave);
 end loop;
 for v in select distinct d.media_id from bt_social.drafts d join bt_social.media m on m.id=d.media_id and m.state='ready' where d.state='published' and d.clase='video' and d.platform in('instagram','facebook')
   and d.published_at between greatest(now()-interval '1 day',(select desde from bt_social.youtube_config)) and now()-interval '3 minutes' and not exists(select from bt_social.youtube_videos y where y.media_id=d.media_id) loop
  perform bt_social.youtube_corto(v.media_id);
 end loop;
 if extract(hour from now() at time zone 'America/Santo_Domingo') not between 7 and 22 then return; end if;
 for v in select * from bt_social.youtube_videos where media_id is not null and creado>now()-interval '2 days' and (estado='revisar' or (estado in('error','listo') and creado<now()-interval '3 hours')) loop
  k:='redes:'||left(md5('youtube:'||v.id),12);
  continue when exists(select from bt_notify.rate_notices r where r.kind=k and (r.sent is not null or r.made>now()-interval '10 minutes'));
  perform bt_notify.owner_notice(k,E'⚠️ NO SE PUDO SUBIR A YOUTUBE SHORTS\n\n'||v.titulo||E'\n\nMotivo: '||case when v.estado='revisar' then 'No se sabe si salió. Mira tu canal antes de repetirlo.'
   when v.resultado->>'motivo' in('uploadLimitExceeded','quotaExceeded') then 'YouTube ya no aceptaba más videos ese día. El de mañana sale normal.'
   when v.resultado->>'paso'='permiso' then 'El permiso de YouTube venció. Hay que darlo otra vez.' else 'YouTube no lo aceptó.' end||E'\n\nSi se repite, pásale este mensaje a Claude.');
 end loop;
end $f$;

-- Se añade a lo que ya existe, sin copiar el resto: el repaso cada diez minutos y no borrar el archivo mientras falte YouTube.
do $$ declare f text;n text;begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 n:=replace(f,' if mod(extract(minute from now())::int,10)=5 then',E' if mod(extract(minute from now())::int,10)=2 then begin perform bt_social.youtube_seguir();exception when others then raise warning ''youtube: %'',sqlerrm;end;end if;\n if mod(extract(minute from now())::int,10)=5 then');
 if n=f then raise exception 'recover'; end if;execute n;
 f:=pg_get_functiondef('bt_social.borrable(uuid)'::regprocedure);
 n:=replace(f,'  when m.state=''excluded'' and m.origin',E'  when exists(select from bt_social.youtube_videos y where y.media_id=m.id and y.youtube_id is null and y.estado in(''listo'',''subiendo'',''error'') and y.creado>now()-interval ''4 hours'') then false\n  when m.state=''excluded'' and m.origin');
 if n=f then raise exception 'borrable'; end if;execute n;
end $$;
revoke all on function bt_social.corto_titulo(text,text,text),bt_social.youtube_subir(text),bt_social.youtube_corto(uuid),bt_social.youtube_al_publicar(),bt_social.youtube_seguir() from public,anon,authenticated;
