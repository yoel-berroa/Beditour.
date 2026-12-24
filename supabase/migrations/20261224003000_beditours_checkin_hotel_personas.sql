-- La lista de check-in incluye el hotel o punto de encuentro y cuántas personas van en la reserva.
create or replace function bt_notify.checkin_rows(d date) returns jsonb language sql stable set search_path to '' as $f$
 select coalesce(jsonb_agg(jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',c.day,'phone',r.whatsapp,'consent',r.whatsapp_opt_in_at is not null,
  'mail',r.email is not null,'lang',r.notice_lang,'link',c.link,'confirmed',c.confirmed,'lat',c.lat,'lng',c.lng,'people',coalesce(r.group_size,r.passenger_count),'hotel',coalesce(k.meeting,r.pickup)) order by r.excursion,r.customer_name,r.reference),'[]')
 from bt_notify.checkins c join public.beditour_reservations r on r.id=c.booking join bt_notify.orders o on o.id=r.id left join bt_notify.contact k on k.booking=r.id
 where c.day=d and (o.stage in ('confirmed','completed') or c.confirmed is not null)
$f$;
