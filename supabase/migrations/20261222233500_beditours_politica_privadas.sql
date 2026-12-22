-- Constancia de que el cliente aceptó la política de cancelación de las excursiones privadas.
alter table public.beditour_reservations
 add column policy_accepted_at timestamptz,
 add column policy_version text check (char_length(policy_version)<=60),
 add constraint beditour_policy_pair check ((policy_accepted_at is null)=(policy_version is null));
grant select (policy_accepted_at,policy_version) on public.beditour_reservations to authenticated;
