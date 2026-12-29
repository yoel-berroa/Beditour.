-- TikTok por Buffer (orden del propietario, 28-dic-2026). Cuando un video sale en Instagram o Facebook, se manda una vez a TikTok.
-- Nace apagado: se enciende después de la prueba aprobada por el propietario. Solo service_role; boletos de un solo uso.
create table bt_social.tiktok_config(id int primary key default 1 check(id=1), activo boolean not null default false, canal text);
insert into bt_social.tiktok_config default values;
create table bt_social.tiktok_posts(
 id bigint generated always as identity primary key,
 media_id uuid unique references bt_social.media(id),
 tipo text not null default 'publicar' check(tipo in('publicar','consulta','prueba')),
 texto text check(char_length(texto)<=2200),
 estado text not null default 'listo' check(estado in('listo','trabajando','enviado','publicado','error','revisar','cancelado')),
 boleto uuid, empezo timestamptz, termino timestamptz, mirado timestamptz, intentos int not null default 0,
 post text, enlace text, resultado jsonb, creado timestamptz not null default now());
alter table bt_social.tiktok_config enable row level security;
alter table bt_social.tiktok_posts enable row level security;
revoke all on bt_social.tiktok_config,bt_social.tiktok_posts from public,anon,authenticated;

create function bt_social.tiktok_llamar(p_id bigint) returns void language plpgsql set search_path to '' as $f$
declare t uuid:=gen_random_uuid();
begin
 update bt_social.tiktok_posts set boleto=t where id=p_id;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/tiktok',headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('ticket',t),timeout_milliseconds:=20000);
end $f$;

-- Descripción sin enlaces con etiquetas de Facebook: en TikTok no se pueden tocar.
create function bt_social.tiktok_texto(p text) returns text language sql immutable set search_path to '' as $f$
 select left(trim(regexp_replace(coalesce(p,''),'\s*https://beditours\.com/\S*$','')),2200) $f$;

create function bt_social.tiktok_enviar(p_media uuid,p_repetir boolean default false) returns text language plpgsql set search_path to '' as $f$
declare n bigint;
begin
 if not exists(select from bt_social.media where id=p_media and mime='video/mp4' and state='ready' and rights) then return 'video_no_disponible'; end if;
 insert into bt_social.tiktok_posts(media_id,texto) select p_media,bt_social.tiktok_texto((select caption from bt_social.drafts where media_id=p_media and platform in('instagram','facebook') order by platform desc limit 1))
  on conflict(media_id) do nothing returning id into n;
 if n is null and p_repetir then update bt_social.tiktok_posts set estado='listo',resultado=null,intentos=0 where media_id=p_media and estado in('error','cancelado') returning id into n; end if;
 if n is null then return 'ya_enviado'; end if;
 perform bt_social.tiktok_llamar(n);return 'en_marcha';
end $f$;

create function bt_social.tiktok_consulta() returns bigint language plpgsql set search_path to '' as $f$
declare n bigint;
begin insert into bt_social.tiktok_posts(tipo) values('consulta') returning id into n;perform bt_social.tiktok_llamar(n);return n; end $f$;

create function public.beditour_tiktok(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare v bt_social.tiktok_posts%rowtype; t uuid:=(p->>'ticket')::uuid;
begin
 select * into v from bt_social.tiktok_posts where boleto=t for update;
 if not found then return '{"ok":false}'; end if;
 if p->>'op'='claim' then
  if v.estado='enviado' then
   if v.mirado>now()-interval '1 minute' then return '{"ok":false}'; end if;
   update bt_social.tiktok_posts set mirado=now() where id=v.id;
   return jsonb_build_object('ok',true,'tipo','revisar','post',v.post);
  elsif v.estado='listo' then
   update bt_social.tiktok_posts set estado='trabajando',empezo=now(),intentos=intentos+1 where id=v.id;
   return jsonb_build_object('ok',true,'tipo',v.tipo,'texto',v.texto,'path',(select path from bt_social.media where id=v.media_id),'canal',(select canal from bt_social.tiktok_config));
  end if;
  return '{"ok":false}';
 elsif p->>'op'='permiso' then
  return jsonb_build_object('ok',v.estado='trabajando' and exists(select from bt_social.media where id=v.media_id and state='ready' and rights) and not (select paused from bt_social.config));
 elsif p->>'op'='finish' then
  if v.estado not in('trabajando','enviado') then return '{"ok":false}'; end if;
  update bt_social.tiktok_posts set estado=case when v.tipo<>'publicar' and p->>'estado'='listo' then 'publicado' else p->>'estado' end,termino=now(),boleto=null,
   post=coalesce(p->>'post',post),enlace=coalesce(case when p->>'enlace' ~ '^https://[a-z.]*tiktok\.com/' then p->>'enlace' end,enlace),resultado=p->'resultado' where id=v.id;
  if p->>'canal' is not null then update bt_social.tiktok_config set canal=coalesce(canal,p->>'canal') where id=1; end if;
  return '{"ok":true}';
 end if;
 raise exception 'op';
end $f$;
revoke all on function public.beditour_tiktok(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_tiktok(jsonb) to service_role;

-- Al publicarse el video en Instagram o Facebook. Un fallo aquí nunca frena esas redes.
create function bt_social.tiktok_al_publicar() returns trigger language plpgsql set search_path to '' as $f$
begin
 if (select activo from bt_social.tiktok_config) and exists(select from bt_social.media where id=new.media_id and mime='video/mp4') then
  begin perform bt_social.tiktok_enviar(new.media_id);exception when others then raise warning 'tiktok: %',sqlerrm;end;
 end if;
 return null;
end $f$;
create trigger tiktok_al_publicar after update of state on bt_social.drafts for each row
 when (new.state='published' and old.state is distinct from new.state and new.platform in('instagram','facebook') and new.media_id is not null) execute function bt_social.tiktok_al_publicar();

-- Cada 10 minutos: mira si TikTok ya lo publicó, repite una vez los fallos seguros y avisa por Telegram si no salió.
create function bt_social.tiktok_seguir() returns void language plpgsql set search_path to '' as $f$
declare v bt_social.tiktok_posts%rowtype; k text; m text;
begin
 update bt_social.tiktok_posts set estado=case when tipo<>'publicar' then 'error' else 'revisar' end,boleto=null,resultado='{"paso":"cortado"}' where estado='trabajando' and empezo<now()-interval '10 minutes';
 for v in select * from bt_social.tiktok_posts where tipo='publicar' and ((estado='enviado' and creado>now()-interval '6 hours') or (estado='listo' and creado between now()-interval '6 hours' and now()-interval '5 minutes') or (estado='error' and intentos<2 and post is null and resultado->>'paso' in('red','cuenta','canales','subida','archivo') and creado>now()-interval '6 hours')) loop
  update bt_social.tiktok_posts set estado='listo' where id=v.id and estado='error';
  perform bt_social.tiktok_llamar(v.id);
 end loop;
 if extract(hour from now() at time zone 'America/Santo_Domingo') not between 7 and 21 then return; end if;
 for v in select * from bt_social.tiktok_posts where tipo='publicar' and creado>now()-interval '3 days' and (estado in('error','revisar') or (estado in('enviado','listo') and creado<now()-interval '6 hours')) and not(estado='error' and intentos<2 and post is null and creado>now()-interval '30 minutes') loop
  k:='redes:'||left(md5('tiktok:'||v.id),12);
  continue when exists(select from bt_notify.rate_notices r where r.kind=k and (r.sent is not null or r.made>now()-interval '10 minutes'));
  m:=case when v.resultado->>'paso'='llave' or v.resultado->>'http'='401' then 'La llave de Buffer venció o no sirve. Hay que crear otra.'
   when v.resultado->>'paso'='canal' then 'TikTok no aparece conectado en Buffer, o es otra cuenta. Entra a Buffer y vuelve a conectarlo.'
   when v.estado in('revisar','enviado') then 'No se sabe si salió. Mira tu TikTok antes de repetirlo.'
   else coalesce(nullif(v.resultado->>'motivo',''),'Buffer o TikTok no lo aceptó.') end;
  perform bt_notify.owner_notice(k,E'⚠️ TIKTOK: un video no salió\n\n'||coalesce((select filename from bt_social.media where id=v.media_id),'Video')||E'\n\nMotivo: '||m||E'\n\nPara arreglarlo, pásale este mensaje a Claude.');
 end loop;
end $f$;
revoke all on function bt_social.tiktok_llamar(bigint),bt_social.tiktok_texto(text),bt_social.tiktok_enviar(uuid,boolean),bt_social.tiktok_consulta(),bt_social.tiktok_al_publicar(),bt_social.tiktok_seguir() from public,anon,authenticated;

do $patch$
declare d text;n text;
begin
 d:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 n:=replace(d,' if mod(extract(minute from now())::int,10)=5 then',' if mod(extract(minute from now())::int,10)=7 then begin perform bt_social.tiktok_seguir();exception when others then raise warning ''tiktok: %'',sqlerrm;end;end if;'||chr(10)||' if mod(extract(minute from now())::int,10)=5 then');
 if n=d then raise exception 'recover';end if;execute n;
end $patch$;
