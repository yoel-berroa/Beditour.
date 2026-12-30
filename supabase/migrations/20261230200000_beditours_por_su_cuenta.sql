-- Quien va por su cuenta no paga taxi ni transporte: también en Santo Domingo y Samaná.
do $$
declare d text; n text;
begin
 d:=pg_get_constraintdef((select oid from pg_constraint where conname='beditour_pricing' and conrelid='public.beditour_reservations'::regclass));
 n:=replace(d,$a$((origin = 'Bayahibe'::text) AND (NOT ((excursion = 'Isla Catalina'::text) AND (NOT (transport IS DISTINCT FROM 'own'::text)))))$a$,
  $b$((origin = 'Bayahibe'::text) AND (transport IS DISTINCT FROM 'own'::text))$b$);
 if n=d then raise exception 'No se encontró la regla de Santo Domingo'; end if;
 d:=n;
 n:=replace(d,$a$WHEN (origin = 'Bayahibe'::text) THEN ((((adults + children) + 9) / 10) * 160)$a$,
  $b$WHEN ((origin = 'Bayahibe'::text) AND (transport IS DISTINCT FROM 'own'::text)) THEN ((((adults + children) + 9) / 10) * 160)$b$);
 if n=d then raise exception 'No se encontró la regla de Samaná'; end if;
 alter table public.beditour_reservations drop constraint beditour_pricing;
 execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
end $$;
