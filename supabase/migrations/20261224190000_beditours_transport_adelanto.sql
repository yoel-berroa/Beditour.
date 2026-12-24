-- Adelanto del 10% para quien va por su cuenta al muelle (Catalina, Saona, Saona VIP).
-- Guarda la elección de transporte en la reserva para que el cobro sepa si va un adelanto del 10%.
-- Aditiva y segura: columna opcional; nada cambia para las reservas actuales.
alter table public.beditour_reservations
  add column if not exists transport text
  check (transport is null or transport in ('own','pickup'));
