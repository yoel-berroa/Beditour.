-- Resumen por canal de «¿Cómo nos encontraste?» para el bot del propietario. Solo lectura.
-- Cuenta desde que la pregunta está publicada y excluye las pruebas internas.
create function public.bt_notify_channels(p_days integer default 30) returns jsonb
 language sql stable security definer set search_path to '' as $f$
 with r as materialized (
  select coalesce(b.found_via,'none') channel,b.found_note,b.created_at,o.received,o.stage='cancelled' off
  from public.beditour_reservations b join bt_notify.orders o on o.id=b.id
  where b.customer_name<>'Prueba Controlada' and b.created_at>=timestamptz '2026-12-24 12:44:00+00'
   and (coalesce(p_days,30)<=0 or (b.created_at at time zone 'America/Santo_Domingo')::date>(now() at time zone 'America/Santo_Domingo')::date-least(coalesce(p_days,30),3650)))
 select jsonb_build_object(
  'rows',(select coalesce(jsonb_agg(z order by z.paid desc,z.bookings desc,z.received desc,z.channel),'[]') from
   (select channel,count(*) filter(where not off) bookings,count(*) filter(where not off and received>0) paid,
    coalesce(sum(received) filter(where not off),0) received,count(*) filter(where off) cancelled from r group by channel) z),
  'notes',(select coalesce(jsonb_agg(n.found_note),'[]') from (select found_note from r where found_note is not null order by created_at desc limit 8) n))
$f$;
revoke all on function public.bt_notify_channels(integer) from public,anon,authenticated;
grant execute on function public.bt_notify_channels(integer) to service_role;
