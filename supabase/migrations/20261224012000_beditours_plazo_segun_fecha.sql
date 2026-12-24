-- Plazo para verificar: 2 horas si la excursión es hoy o mañana; si es después, hasta las 8:00 PM del día anterior, con un máximo de 48 horas porque PayPal garantiza la retención 3 días.
create function bt_notify.verify_until(d date,t timestamptz) returns timestamptz language sql immutable set search_path to '' as $f$
 select case when d<=(t at time zone 'America/Santo_Domingo')::date+1 then t+interval '2 hours'
  else least(t+interval '48 hours',(d-1+time '20:00') at time zone 'America/Santo_Domingo') end
$f$;
revoke all on function bt_notify.verify_until(date,timestamptz) from public,anon,authenticated;
do $do$
declare s text:=pg_get_functiondef('public.beditour_payer(jsonb)'::regprocedure); a text:='coalesce(deadline,now()+interval ''1 hour'')';
begin
 if position(a in s)=0 then raise exception 'beditour_payer changed; inspect before modifying';end if;
 execute replace(replace(s,a,'coalesce(deadline,bt_notify.verify_until(r.excursion_date,now()))'),'-- Plazo: 1 hora desde que se retiene el pago.','-- Plazo: verify_until, desde que se retiene el pago.');
end $do$;
