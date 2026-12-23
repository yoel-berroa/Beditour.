-- El panel lee estas columnas; la política RLS de administrador sigue limitando las filas.
grant select (policy_accepted_at, policy_version) on public.beditour_reservations to authenticated;
