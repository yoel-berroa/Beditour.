-- Límite para el correo de recuperación del panel: solo el administrador, uno cada 2 minutos y 5 al día.
create table beditour_private.recoveries(at timestamptz primary key default clock_timestamp());
alter table beditour_private.recoveries enable row level security;
revoke all on beditour_private.recoveries from public, anon, authenticated, service_role;
create function public.beditour_recovery(p_email text) returns boolean language plpgsql security definer set search_path to '' as $f$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(19021241);
 delete from beditour_private.recoveries where at<now()-interval '2 days';
 if not exists(select from beditour_private.admin_emails a join auth.users u on lower(u.email)=a.email where a.email=lower(p_email) and u.email_confirmed_at is not null)
  or exists(select from beditour_private.recoveries where at>now()-interval '2 minutes')
  or (select count(*)>=5 from beditour_private.recoveries where at>now()-interval '1 day') then return false; end if;
 insert into beditour_private.recoveries default values;
 return true;
end $f$;
revoke all on function public.beditour_recovery(text) from public, anon, authenticated;
grant execute on function public.beditour_recovery(text) to service_role;
