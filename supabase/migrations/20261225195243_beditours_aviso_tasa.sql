-- Aviso al propietario por Telegram cuando cambia la tasa del dólar (precios en pesos de Google Maps). Sin datos de clientes.
create table bt_notify.rate_notices(
 id uuid primary key default gen_random_uuid(), day date not null unique, text text not null check(length(text) between 3 and 2500),
 made timestamptz not null default now(), claimed timestamptz, sent timestamptz);
alter table bt_notify.rate_notices enable row level security;
revoke all on bt_notify.rate_notices from public,anon,authenticated;

-- La llama la tarea semanal de la tasa. Un aviso por día; si no salió, se puede repetir.
create function bt_notify.rate_report(p_text text) returns text language plpgsql set search_path to '' as $f$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date; n uuid;
begin
 insert into bt_notify.rate_notices as r(day,text) values(d,trim(p_text))
  on conflict(day) do update set text=excluded.text,made=now(),claimed=null where r.sent is null returning id into n;
 if n is null then return 'ya enviado hoy';end if;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/aviso-tasa',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='bt_notify_gateway')),
  body:=jsonb_build_object('id',n),timeout_milliseconds:=20000);
 return 'en camino';
end $f$;
revoke all on function bt_notify.rate_report(text) from public,anon,authenticated;

create function public.bt_notify_rate(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare t text;
begin
 if p->>'op'='claim' then
  update bt_notify.rate_notices set claimed=now() where id=(p->>'id')::uuid and sent is null and claimed is null and made>now()-interval '10 minutes' returning text into t;
  return case when t is null then null else jsonb_build_object('text',t) end;
 elsif p->>'op'='sent' then update bt_notify.rate_notices set sent=now() where id=(p->>'id')::uuid and claimed is not null and sent is null;return 'true'::jsonb;end if;
 raise exception 'Acción no válida' using errcode='22023';
end $f$;
revoke all on function public.bt_notify_rate(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_rate(jsonb) to service_role;
