-- Un enlace del guía por reserva (orden del propietario, 29-dic-2026): él manda el del grupo exacto y el guía solo toma la foto, sin marcar a nadie.
alter table bt_notify.checkins add column guide uuid not null default gen_random_uuid() unique, add column guide_opened timestamptz;

create or replace function bt_notify.checkin_rows(d date) returns jsonb language sql stable set search_path to '' as $f$
 select coalesce(jsonb_agg(jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',c.day,'phone',r.whatsapp,'consent',r.whatsapp_opt_in_at is not null,
  'mail',r.email is not null,'lang',r.notice_lang,'link',c.link,'confirmed',c.confirmed,'lat',c.lat,'lng',c.lng,'people',coalesce(r.group_size,r.passenger_count),'hotel',coalesce(k.meeting,r.pickup),
  'selfie',(select min(f.taken) from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=r.id and f.day=c.day and f.kind='selfie'),
  'group',(select min(f.taken) from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=r.id and f.day=c.day and f.kind='grupo'),
  'guide',c.guide,'opened',c.guide_opened) order by r.excursion,r.customer_name,r.reference),'[]')
 from bt_notify.checkins c join public.beditour_reservations r on r.id=c.booking join bt_notify.orders o on o.id=r.id left join bt_notify.contact k on k.booking=r.id
 where c.day=d and (o.stage in ('confirmed','completed') or c.confirmed is not null)
$f$;

create or replace function public.beditour_trip_photo(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare op text:=p->>'op'; hoy date:=bt_notify.checkin_today(); c bt_notify.checkins; r public.beditour_reservations; clase text; abierto boolean; k uuid;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 -- 180 días: el plazo de PayPal para reclamar. Con una reclamación abierta, o cerrada hace menos de 30 días, la foto se conserva.
 if op='old' then return (select coalesce(jsonb_agg(id),'[]') from (select f.id from bt_notify.trip_photos f where f.purged is null and f.day<hoy-180
   and not exists(select from bt_notify.trip_photo_bookings b join bt_notify.disputes q on q.booking=b.booking where b.photo=f.id and (q.status is distinct from 'RESOLVED' or q.seen>now()-interval '30 days')) order by f.taken limit 100) x);
 elsif op='purged' then update bt_notify.trip_photos set purged=now() where p->'ids' ? id::text;return 'true';end if;
 clase:=case when p ? 'guide' then 'grupo' when p ? 'link' then 'selfie' end;
 if clase='grupo' then select * into c from bt_notify.checkins where guide=(p->>'guide')::uuid;
 elsif clase='selfie' then select * into c from bt_notify.checkins where link=(p->>'link')::uuid;
 else return null;end if;
 if c.booking is null then return null;end if;
 select * into r from public.beditour_reservations where id=c.booking;
 -- El guía puede subirla ese día y hasta el mediodía siguiente, por si no tenía señal. Después el enlace ya no enseña el nombre.
 abierto:=(c.confirmed is not null or exists(select from bt_notify.orders o where o.id=r.id and o.stage in ('confirmed','completed')))
  and (c.day=hoy or (c.day=hoy-1 and extract(hour from now() at time zone 'America/Santo_Domingo')<12));
 if op='guide' and clase='grupo' then
  update bt_notify.checkins set guide_opened=coalesce(guide_opened,now()) where guide=c.guide;
  return jsonb_build_object('tour',r.excursion,'day',c.day,'open',abierto,'early',c.day>hoy,'customer',case when abierto then r.customer_name end,'people',case when abierto then coalesce(r.group_size,r.passenger_count) end,
   'photos',(select count(*) from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=c.booking and f.day=c.day and f.kind='grupo'));
 end if;
 if clase='grupo' and (not abierto or (select count(*) from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=c.booking and f.day=c.day and f.kind='grupo')>=5) then return null;end if;
 if clase='selfie' and (c.confirmed is null or c.day<>hoy or exists(select from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=c.booking and f.day=c.day and f.kind='selfie')) then return null;end if;
 if op='check' then return jsonb_build_object('id',gen_random_uuid());end if;
 if op is distinct from 'save' then return null;end if;
 k:=(p->>'id')::uuid;
 if not exists(select from storage.objects o where o.bucket_id='beditours-pruebas' and o.name=k||'.jpg' and (o.metadata->>'size')::int=(p->>'bytes')::int) then raise exception 'Foto incompleta';end if;
 insert into bt_notify.trip_photos(id,kind,day,tour,bytes,sha,ip,agent,statement) values(k,clase,c.day,r.excursion,(p->>'bytes')::int,p->>'sha',left(p->>'ip',64),left(p->>'agent',300),left(p->>'statement',600));
 insert into bt_notify.trip_photo_bookings(photo,booking) values(k,c.booking);
 return jsonb_build_object('kind',clase,'tour',r.excursion,'day',c.day,'refs',jsonb_build_array(r.reference),'rows',bt_notify.checkin_rows(c.day));
end $f$;

do $m$ declare d text;n text;begin
 d:=pg_get_functiondef('bt_notify.checkin_prepare()'::regprocedure);
 n:=regexp_replace(d,' insert into bt_notify\.guide_links.*?on conflict do nothing;\n','');
 if n=d then raise exception 'prepare';end if;execute n;
end $m$;
-- El enlace de hoy, si ya se mandó, sigue sirviendo cuando la excursión tiene una sola reserva.
update bt_notify.checkins c set guide=g.token from bt_notify.guide_links g,public.beditour_reservations r where r.id=c.booking and g.day=c.day and g.tour=r.excursion
 and (select count(*) from bt_notify.checkins z join public.beditour_reservations y on y.id=z.booking where z.day=c.day and y.excursion=r.excursion)=1;
drop table bt_notify.guide_links;
