-- Samaná: con ballenas (15/1–30/3, fecha de la actividad) US$125/70; resto del año sin ballenas US$105/65.
do $$
declare d text; n text;
  old constant text := '((origin = ''Punta Cana''::text) AND (adult_rate_usd = 125) AND (child_rate_usd = 70) AND (extra_usd = 0))';
  season constant text := '(((EXTRACT(month FROM excursion_date) * (100)::numeric) + EXTRACT(day FROM excursion_date)) BETWEEN 115 AND 330)';
begin
  select pg_get_constraintdef(oid) into d from pg_constraint where conname='beditour_pricing' and conrelid='public.beditour_reservations'::regclass;
  if position(old in d)=0 then raise exception 'beditour_pricing inesperada'; end if;
  n := replace(d, old, format('((origin = ''Punta Cana''::text) AND (extra_usd = 0) AND (adult_rate_usd = CASE WHEN %1$s THEN 125 ELSE 105 END) AND (child_rate_usd = CASE WHEN %1$s THEN 70 ELSE 65 END))', season));
  alter table public.beditour_reservations drop constraint beditour_pricing;
  execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
end $$;
