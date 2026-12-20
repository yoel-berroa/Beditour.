-- Separate the hosted guest card order from PayPal wallet; existing wallet orders remain valid.
alter table public.beditour_reservations add column if not exists paypal_checkout_method text check (paypal_checkout_method in ('card','paypal'));
