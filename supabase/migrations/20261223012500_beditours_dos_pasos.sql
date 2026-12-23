-- Si la cuenta tiene verificación en dos pasos activa, todo acceso de administración exige una sesión aal2.
create or replace function beditour_private.is_admin() returns boolean
language sql stable security definer set search_path to '' as $function$
  select auth.uid() is not null and exists (
    select 1 from auth.users u
    join beditour_private.admin_emails a on a.email=lower(u.email)
    where u.id=auth.uid() and u.email_confirmed_at is not null
  ) and (coalesce(auth.jwt()->>'aal','')='aal2' or not exists (
    select 1 from auth.mfa_factors f where f.user_id=auth.uid() and f.status='verified'
  ))
$function$;
