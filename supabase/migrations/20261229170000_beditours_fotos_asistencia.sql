-- Fotos de asistencia (orden del propietario, 29-dic-2026): selfie del cliente en su check-in y foto del grupo que sube el guía con un enlace por excursión y día.
-- Son prueba para reclamaciones de PayPal. Carpeta privada, solo service_role; se borran a los 7 meses.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('beditours-pruebas','beditours-pruebas',false,4194304,array['image/jpeg']) on conflict(id) do nothing;
create table bt_notify.trip_photos(
 id uuid primary key, kind text not null check(kind in('selfie','grupo')), day date not null, tour text not null, bytes integer not null check(bytes between 5000 and 4194304), sha text not null check(sha ~ '^[0-9a-f]{64}$'),
 taken timestamptz not null default clock_timestamp(), ip text check(length(ip)<=64), agent text check(length(agent)<=300), statement text check(length(statement)<=600), purged timestamptz);
create table bt_notify.trip_photo_bookings(photo uuid not null references bt_notify.trip_photos(id) on delete cascade, booking uuid not null references public.beditour_reservations(id) on delete cascade, primary key(photo,booking));
create index on bt_notify.trip_photo_bookings(booking);
create table bt_notify.guide_links(day date not null, tour text not null, token uuid not null unique default gen_random_uuid(), opened timestamptz, primary key(day,tour));
alter table bt_notify.trip_photos enable row level security;alter table bt_notify.trip_photo_bookings enable row level security;alter table bt_notify.guide_links enable row level security;
revoke all on bt_notify.trip_photos,bt_notify.trip_photo_bookings,bt_notify.guide_links from public,anon,authenticated;

-- Pasos de cada reserva: check-in, selfie y foto del guía.
create or replace function bt_notify.checkin_rows(d date) returns jsonb language sql stable set search_path to '' as $f$
 select coalesce(jsonb_agg(jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',c.day,'phone',r.whatsapp,'consent',r.whatsapp_opt_in_at is not null,
  'mail',r.email is not null,'lang',r.notice_lang,'link',c.link,'confirmed',c.confirmed,'lat',c.lat,'lng',c.lng,'people',coalesce(r.group_size,r.passenger_count),'hotel',coalesce(k.meeting,r.pickup),
  'selfie',(select min(f.taken) from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=r.id and f.day=c.day and f.kind='selfie'),
  'group',(select min(f.taken) from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=r.id and f.day=c.day and f.kind='grupo'),
  'guide',g.token,'opened',g.opened) order by r.excursion,r.customer_name,r.reference),'[]')
 from bt_notify.checkins c join public.beditour_reservations r on r.id=c.booking join bt_notify.orders o on o.id=r.id left join bt_notify.contact k on k.booking=r.id left join bt_notify.guide_links g on g.day=c.day and g.tour=r.excursion
 where c.day=d and (o.stage in ('confirmed','completed') or c.confirmed is not null)
$f$;

create function public.beditour_trip_photo(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare op text:=p->>'op'; hoy date:=bt_notify.checkin_today(); g bt_notify.guide_links; c bt_notify.checkins; r public.beditour_reservations; filas jsonb; quien uuid[]; clase text; dia date; excursion text; k uuid;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if op='old' then return (select coalesce(jsonb_agg(id),'[]') from (select id from bt_notify.trip_photos where purged is null and taken<now()-interval '210 days' order by taken limit 100) x);
 elsif op='purged' then update bt_notify.trip_photos set purged=now() where p->'ids' ? id::text;return 'true';end if;
 if p ? 'guide' then
  select * into g from bt_notify.guide_links where token=(p->>'guide')::uuid;
  if not found then return null;end if;
  dia:=g.day;excursion:=g.tour;clase:='grupo';
  select coalesce(jsonb_agg(x),'[]') into filas from jsonb_array_elements(bt_notify.checkin_rows(dia)) x where x->>'tour'=excursion;
  -- El guía puede subirla ese día y hasta el mediodía siguiente, por si no tenía señal. Después el enlace ya no enseña nombres.
  if op='guide' then
   update bt_notify.guide_links set opened=coalesce(opened,now()) where token=g.token;
   return jsonb_build_object('tour',excursion,'day',dia,'open',dia=hoy or (dia=hoy-1 and extract(hour from now() at time zone 'America/Santo_Domingo')<12),'early',dia>hoy,
    'photos',(select count(*) from bt_notify.trip_photos f where f.day=dia and f.tour=excursion and f.kind='grupo'),
    'rows',(select coalesce(jsonb_agg(jsonb_build_object('ref',x->>'reference','name',x->>'customer','people',x->'people','done',x->>'group' is not null)),'[]') from jsonb_array_elements(filas) x where dia=hoy or (dia=hoy-1 and extract(hour from now() at time zone 'America/Santo_Domingo')<12)));
  end if;
  if not(dia=hoy or (dia=hoy-1 and extract(hour from now() at time zone 'America/Santo_Domingo')<12)) or (select count(*) from bt_notify.trip_photos f where f.day=dia and f.tour=excursion and f.kind='grupo')>=15 then return null;end if;
  select array_agg(z.id) into quien from public.beditour_reservations z join bt_notify.checkins q on q.booking=z.id and q.day=dia where z.excursion=g.tour and p->'who' ? z.reference and exists(select from jsonb_array_elements(filas) x where x->>'reference'=z.reference);
  if quien is null then return null;end if;
 elsif p ? 'link' then
  select * into c from bt_notify.checkins where link=(p->>'link')::uuid;
  if not found or c.confirmed is null or c.day<>hoy then return null;end if;
  if exists(select from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=c.booking and f.day=c.day and f.kind='selfie') then return null;end if;
  select * into r from public.beditour_reservations where id=c.booking;dia:=c.day;excursion:=r.excursion;clase:='selfie';quien:=array[c.booking];
 else return null;end if;
 if op='check' then return jsonb_build_object('id',gen_random_uuid());end if;
 if op<>'save' then return null;end if;
 k:=(p->>'id')::uuid;
 if not exists(select from storage.objects o where o.bucket_id='beditours-pruebas' and o.name=k||'.jpg' and (o.metadata->>'size')::int=(p->>'bytes')::int) then raise exception 'Foto incompleta';end if;
 insert into bt_notify.trip_photos(id,kind,day,tour,bytes,sha,ip,agent,statement) values(k,clase,dia,excursion,(p->>'bytes')::int,p->>'sha',left(p->>'ip',64),left(p->>'agent',300),left(p->>'statement',600));
 insert into bt_notify.trip_photo_bookings(photo,booking) select k,unnest(quien);
 return jsonb_build_object('kind',clase,'tour',excursion,'day',dia,'refs',(select jsonb_agg(z.reference) from public.beditour_reservations z where z.id=any(quien)),'rows',bt_notify.checkin_rows(dia));
end $f$;
revoke all on function public.beditour_trip_photo(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_trip_photo(jsonb) to service_role;

do $m$ declare d text;n text;begin
 d:=pg_get_functiondef('public.beditour_checkin(jsonb)'::regprocedure);
 n:=replace(d,'''located'',c.lat is not null)','''located'',c.lat is not null,''selfie'',exists(select from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=c.booking and f.day=c.day and f.kind=''selfie''),''camera'',c.confirmed is not null and c.day=bt_notify.checkin_today())');
 if n=d then raise exception 'checkin';end if;execute n;
 d:=pg_get_functiondef('public.bt_notify_checkin(jsonb)'::regprocedure);
 n:=replace(d,'''checks'',(select','''photos'',(select coalesce(jsonb_agg(jsonb_build_object(''id'',f.id,''kind'',f.kind,''taken'',f.taken,''ip'',f.ip,''agent'',f.agent,''sha'',f.sha,''others'',(select count(*)-1 from bt_notify.trip_photo_bookings w where w.photo=f.id)) order by f.kind desc,f.taken),''[]'') from bt_notify.trip_photo_bookings b join bt_notify.trip_photos f on f.id=b.photo where b.booking=r.id and f.purged is null),
   ''checks'',(select');
 if n=d then raise exception 'proof';end if;execute n;
 d:=pg_get_functiondef('bt_notify.checkin_prepare()'::regprocedure);
 n:=replace(d,' with fresh as (',' insert into bt_notify.guide_links(day,tour) select distinct d,o.excursion from bt_notify.orders o where o.excursion_date=d and o.stage in (''confirmed'',''completed'') and o.customer_name<>''Prueba Controlada'' on conflict do nothing;
 with fresh as (');
 if n=d then raise exception 'prepare';end if;execute n;
end $m$;
