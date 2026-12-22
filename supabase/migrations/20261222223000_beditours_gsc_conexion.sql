-- Token de Search Console cifrado en Vault y enlaces de conexión de un solo uso. Solo service_role.
create table bt_growth.gsc_links(hash text primary key, expires timestamptz not null, used timestamptz);
alter table bt_growth.gsc_links enable row level security;
revoke all on bt_growth.gsc_links from public, anon, authenticated;
create function public.beditour_growth_gsc(p jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare h text:=encode(sha256(convert_to(coalesce(p->>'nonce',''),'UTF8')),'hex'); s uuid;
begin
 if p->>'op'='read' then
  return jsonb_build_object('token',(select decrypted_secret from vault.decrypted_secrets where name='gsc_refresh_token'));
 elsif p->>'op'='check' then
  return jsonb_build_object('ok',exists(select from bt_growth.gsc_links where hash=h and used is null and expires>now()));
 elsif p->>'op'='save' then
  if length(coalesce(p->>'token','')) not between 20 and 1000 then return jsonb_build_object('ok',false); end if;
  update bt_growth.gsc_links set used=now() where hash=h and used is null and expires>now();
  if not found then return jsonb_build_object('ok',false); end if;
  select id into s from vault.secrets where name='gsc_refresh_token';
  if s is null then perform vault.create_secret(p->>'token','gsc_refresh_token','Search Console, solo lectura');
  else perform vault.update_secret(s,p->>'token'); end if;
  return jsonb_build_object('ok',true);
 end if;
 raise exception 'op';
end $f$;
revoke all on function public.beditour_growth_gsc(jsonb) from public, anon, authenticated;
grant execute on function public.beditour_growth_gsc(jsonb) to service_role;
