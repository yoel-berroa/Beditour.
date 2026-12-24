-- La restricción de precios acepta lo que ya muestra la web y calcula create-reservation:
-- taxi de Bayahibe por cada 10 personas de pago (Saona y VIP US$30; Catalina y Santo Domingo US$40), sin taxi si van por su cuenta al muelle,
-- y Saona desde Santo Domingo por cuenta propia a la tarifa normal, sin mínimo de 6.
do $patch$
declare d text; n text;
begin
 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_pricing';
 n:=regexp_replace(d,'WHEN \(excursion = ''Saona Vip 4 playas''::text\) THEN.*?(?=WHEN \(excursion = ''Samaná''::text\))',
 $r$WHEN (excursion = 'Saona Vip 4 playas') THEN (origin in ('Punta Cana','Bayahibe') and adult_rate_usd=105 and child_rate_usd=70 and adults+children+infants<=999
   and extra_usd=case when origin='Bayahibe' and transport is distinct from 'own' then (adults+children+9)/10*30 else 0 end)
 WHEN (excursion = 'Isla Saona') THEN case when origin='Santo Domingo' and transport is distinct from 'own' then adults+children>=6 and adult_rate_usd=95 and child_rate_usd=65 and extra_usd=0
   else adult_rate_usd=65 and child_rate_usd=45 and extra_usd=case when origin='Bayahibe' and transport is distinct from 'own' then (adults+children+9)/10*30 else 0 end end
 WHEN (excursion in ('Isla Catalina','Santo Domingo')) THEN (origin in ('Punta Cana','Bayahibe') and adult_rate_usd=65 and child_rate_usd=45
   and extra_usd=case when origin='Bayahibe' and not (excursion='Isla Catalina' and transport is not distinct from 'own') then (adults+children+9)/10*40 else 0 end)
 $r$);
 if n=d then raise exception 'sin coincidencia';end if;
 alter table public.beditour_reservations drop constraint beditour_pricing;
 execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
end $patch$;
