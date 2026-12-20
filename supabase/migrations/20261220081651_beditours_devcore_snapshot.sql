-- DEV CORE: private read-only snapshot for the existing admin and authenticated owner bot.
create schema if not exists bt_devcore;
revoke all on schema bt_devcore from public, anon, authenticated;
create table bt_devcore.snapshot (
 singleton boolean primary key default true check(singleton),
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=131072),
 synced_at timestamptz not null default now()
);
alter table bt_devcore.snapshot enable row level security;
revoke all on table bt_devcore.snapshot from public, anon, authenticated, service_role;
create function bt_devcore.read_snapshot() returns jsonb language sql stable set search_path='' as $$
 select coalesce((select payload || jsonb_build_object('synced_at',synced_at) from bt_devcore.snapshot where singleton),jsonb_build_object('available',false))
$$;
revoke all on function bt_devcore.read_snapshot() from public, anon, authenticated, service_role;
create function public.beditour_devcore_admin() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or public.beditour_admin_access() is not true then raise exception 'No autorizado' using errcode='42501'; end if;
 return bt_devcore.read_snapshot();
end $$;
revoke all on function public.beditour_devcore_admin() from public, anon, authenticated, service_role;
grant execute on function public.beditour_devcore_admin() to authenticated;
create function public.beditour_devcore_bot() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 return bt_devcore.read_snapshot();
end $$;
revoke all on function public.beditour_devcore_bot() from public, anon, authenticated, service_role;
grant execute on function public.beditour_devcore_bot() to service_role;
create function public.beditour_devcore_publish(p_snapshot jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 if jsonb_typeof(p_snapshot) is distinct from 'object' or p_snapshot->>'commit' is null or p_snapshot->>'commit' !~ '^[0-9a-f]{40}$' or
   jsonb_typeof(p_snapshot->'tasks') is distinct from 'array' or jsonb_typeof(p_snapshot->'modules') is distinct from 'array' or
   p_snapshot->>'updated_at' is null or octet_length(p_snapshot::text)>131072 then
   raise exception 'Snapshot inválido' using errcode='22023';
 end if;
 insert into bt_devcore.snapshot(singleton,payload,synced_at) values(true,p_snapshot,now())
 on conflict(singleton) do update set payload=excluded.payload,synced_at=excluded.synced_at;
 return jsonb_build_object('synced',true,'commit',p_snapshot->>'commit');
end $$;
revoke all on function public.beditour_devcore_publish(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.beditour_devcore_publish(jsonb) to service_role;
