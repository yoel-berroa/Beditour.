-- El panel lee estas columnas; la política RLS de administrador sigue limitando las filas.
grant select (jetski_shift, jetski_single, jetski_double) on public.beditour_reservations to authenticated;
