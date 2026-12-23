-- El panel lee estas columnas; la política RLS de administrador sigue limitando las filas.
grant select (dolphin, dolphin_fee) on public.beditour_reservations to authenticated;
