-- Copia de seguridad semanal de los datos (pedida por el propietario, 30-dic-2026). Cifrada con su clave pública; llega a su correo.
create table if not exists beditour_private.backup_key(singleton boolean primary key default true check(singleton),public_key text not null,created timestamptz not null default now());
create table if not exists beditour_private.backup_state(singleton boolean primary key default true check(singleton),ticket uuid,started timestamptz,sent timestamptz);
alter table beditour_private.backup_key enable row level security;
alter table beditour_private.backup_state enable row level security;
revoke all on beditour_private.backup_key,beditour_private.backup_state from public,anon,authenticated;
insert into beditour_private.backup_state default values on conflict do nothing;

create or replace function bt_notify.backup_start(p_force boolean default false) returns text language plpgsql security definer set search_path to '' as $f$
declare s beditour_private.backup_state; t uuid:=gen_random_uuid();
begin
 if not exists(select 1 from beditour_private.backup_key) then return 'sin clave';end if;
 select * into s from beditour_private.backup_state for update;
 if not p_force and (s.sent>now()-interval '6 days 20 hours' or s.started>now()-interval '20 hours') then return 'no toca';end if;
 if s.sent<now()-interval '15 days' then perform bt_notify.owner_notice('copias',E'⚠️ La copia de seguridad semanal lleva más de dos semanas sin salir. Pásale este mensaje a Claude.');end if;
 update beditour_private.backup_state set ticket=t,started=now() where singleton;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/copia-semanal',body:=jsonb_build_object('ticket',t),headers:='{"Content-Type":"application/json"}'::jsonb,timeout_milliseconds:=60000);
 return 'enviando';
exception when others then return 'error '||sqlstate;
end $f$;
revoke all on function bt_notify.backup_start(boolean) from public,anon,authenticated;

create or replace function public.beditour_backup_worker(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare s beditour_private.backup_state; t text; rows jsonb; datos jsonb:='{}';
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into s from beditour_private.backup_state for update;
 if s.ticket is null or s.ticket::text is distinct from p->>'ticket' or s.started<now()-interval '10 minutes' then return jsonb_build_object('ok',false);end if;
 if p->>'op'='done' then update beditour_private.backup_state set sent=now(),ticket=null where singleton;return jsonb_build_object('ok',true);end if;
 foreach t in array array['public.beditour_reservations','public.beditour_balances','public.beditour_saona_capacity',
  'beditour_private.admin_emails','beditour_private.blocks','beditour_private.cutoffs','beditour_private.dolphin_rates','beditour_private.dolphin_routes',
  'beditour_private.park_packages','beditour_private.vessels','beditour_private.notifications','bt_notify.contact','bt_notify.consents','bt_notify.payer_checks',
  'bt_notify.refunds','bt_notify.disputes','bt_notify.checkins','bt_notify.reviews','bt_notify.trip_photos','bt_notify.trip_photo_bookings','bt_notify.private_intents',
  'bt_social.config','bt_social.media','bt_social.drafts','bt_social.editorial_topics','bt_social.youtube_videos','bt_social.tiktok_posts','bt_growth.config','bt_growth.hits'] loop
  -- Los permisos de un solo uso no van en la copia.
  execute format('select coalesce(jsonb_agg(to_jsonb(x)-array[''token'',''boleto'',''ticket'']),''[]'') from %s x',t) into rows;
  datos:=datos||jsonb_build_object(t,rows);
 end loop;
 return jsonb_build_object('ok',true,'public_key',(select public_key from beditour_private.backup_key),'email',(select email from beditour_private.admin_emails limit 1),'datos',datos);
end $f$;
revoke all on function public.beditour_backup_worker(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_backup_worker(jsonb) to service_role;

create or replace function public.beditour_backup_admin(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
 if not beditour_private.is_admin() then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'op'='set_key' then
  if coalesce(p->>'public_key','') !~ '^[A-Za-z0-9+/=]+$' or length(p->>'public_key') not between 300 and 1200 then raise exception 'Clave no válida';end if;
  insert into beditour_private.backup_key(public_key) values(p->>'public_key') on conflict(singleton) do update set public_key=excluded.public_key,created=now();
  perform bt_notify.backup_start(true);
 elsif p->>'op'='send' then perform bt_notify.backup_start(true);
 end if;
 return jsonb_build_object('key_created',(select created from beditour_private.backup_key),'sent',(select sent from beditour_private.backup_state));
end $f$;
revoke all on function public.beditour_backup_admin(jsonb) from public,anon;
grant execute on function public.beditour_backup_admin(jsonb) to authenticated;

-- Sin tarea nueva: se suma a la revisión diaria de la mañana, que sigue igual.
select cron.alter_job((select jobid from cron.job where jobname='beditours-revision-reservas'),command:='select bt_notify.backup_start(); select bt_notify.booking_check()');

-- La auditoría de permisos conoce la función nueva del panel.
do $m$ declare d text:=pg_get_functiondef('public.beditour_security_state()'::regprocedure); begin
 if position('beditour_backup_admin' in d)=0 then execute replace(d,'''public.beditour_admin_access'',','''public.beditour_admin_access'',''public.beditour_backup_admin'','); end if;
end $m$;
