-- YouTube: permiso del propietario (token cifrado en Vault), cola de videos y subida con boleto de un solo uso. Solo service_role.
create table bt_social.youtube_links(hash text primary key, expires timestamptz not null, used timestamptz);
create table bt_social.youtube_videos(
 id bigint generated always as identity primary key,
 clave text not null unique check(clave ~ '^[a-z0-9-]{3,80}$'),
 archivo text not null check(archivo ~ '^https://github\.com/yoel-berroa/Beditour\./releases/download/youtube/[A-Za-z0-9._-]+\.mp4$'),
 titulo text not null check(char_length(titulo) between 5 and 100 and titulo !~ '[<>]'),
 descripcion text not null check(octet_length(descripcion)<=5000 and descripcion !~ '[<>]'),
 idioma text not null default 'es' check(idioma in('es','en','fr','pt','it','de')),
 subtitulos text check(octet_length(subtitulos)<500000),
 portada text check(portada ~ '^https://github\.com/yoel-berroa/Beditour\./releases/download/youtube/[A-Za-z0-9._-]+\.jpg$'),
 visibilidad text not null default 'private' check(visibilidad in('private','unlisted','public')),
 estado text not null default 'listo' check(estado in('listo','subiendo','subido','error','revisar')),
 boleto uuid, empezo timestamptz, termino timestamptz, youtube_id text, resultado jsonb, creado timestamptz not null default now());
alter table bt_social.youtube_links enable row level security;
alter table bt_social.youtube_videos enable row level security;
revoke all on bt_social.youtube_links,bt_social.youtube_videos from public,anon,authenticated;

create function public.beditour_youtube(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare h text:=encode(sha256(convert_to(coalesce(p->>'nonce',''),'UTF8')),'hex'); s uuid; v bt_social.youtube_videos%rowtype;
begin
 if p->>'op'='check' then
  return jsonb_build_object('ok',exists(select from bt_social.youtube_links where hash=h and used is null and expires>now()));
 elsif p->>'op'='save' then
  if length(coalesce(p->>'token','')) not between 20 and 1000 then return jsonb_build_object('ok',false); end if;
  update bt_social.youtube_links set used=now() where hash=h and used is null and expires>now();
  if not found then return jsonb_build_object('ok',false); end if;
  select id into s from vault.secrets where name='youtube_refresh_token';
  if s is null then perform vault.create_secret(p->>'token','youtube_refresh_token','Canal de YouTube de Beditours');
  else perform vault.update_secret(s,p->>'token'); end if;
  return jsonb_build_object('ok',true);
 elsif p->>'op'='claim' then
  update bt_social.youtube_videos set estado='subiendo',empezo=now() where boleto=(p->>'ticket')::uuid and estado='listo' returning * into v;
  if not found then return jsonb_build_object('ok',false); end if;
  return jsonb_build_object('ok',true,'video',to_jsonb(v)-'boleto','token',(select decrypted_secret from vault.decrypted_secrets where name='youtube_refresh_token'));
 elsif p->>'op'='finish' then
  update bt_social.youtube_videos set estado=p->>'estado',termino=now(),boleto=null,youtube_id=coalesce(p->>'youtube_id',youtube_id),resultado=p->'resultado'
   where boleto=(p->>'ticket')::uuid and estado='subiendo';
  return jsonb_build_object('ok',found);
 end if;
 raise exception 'op';
end $f$;
revoke all on function public.beditour_youtube(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_youtube(jsonb) to service_role;

-- Enlace para dar el permiso: vale una hora y una sola vez.
create function bt_social.youtube_enlace() returns text language plpgsql set search_path to '' as $f$
declare n uuid:=gen_random_uuid();
begin
 insert into bt_social.youtube_links(hash,expires) values(encode(sha256(convert_to(n::text,'UTF8')),'hex'),now()+interval '1 hour');
 return 'https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/youtube?start='||n;
end $f$;
revoke all on function bt_social.youtube_enlace() from public,anon,authenticated;

-- Sube un video de la cola. «revisar» no se reintenta solo: puede que YouTube sí lo haya recibido.
create function bt_social.youtube_subir(p_clave text) returns text language plpgsql set search_path to '' as $f$
declare t uuid:=gen_random_uuid();
begin
 if not exists(select from vault.secrets where name='youtube_refresh_token') then return 'sin_permiso'; end if;
 update bt_social.youtube_videos set estado='listo',boleto=t,resultado=null where clave=p_clave and estado in('listo','error');
 if not found then return 'no_disponible'; end if;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/youtube',headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('ticket',t),timeout_milliseconds:=20000);
 return 'en_marcha';
end $f$;
revoke all on function bt_social.youtube_subir(text) from public,anon,authenticated;
