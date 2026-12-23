-- El cliente confirma el día de la excursión que la está realizando. Una fila por reserva y día; la confirmación no se sobrescribe.
create table bt_notify.checkins(
 booking uuid not null references public.beditour_reservations(id) on delete cascade,
 day date not null,
 link uuid not null unique default gen_random_uuid(),
 created timestamptz not null default now(),
 told timestamptz, noticed timestamptz,
 confirmed timestamptz, lat double precision check(lat between -90 and 90), lng double precision check(lng between -180 and 180),
 accuracy integer, ip text check(length(ip)<=64), agent text check(length(agent)<=300), lang text, statement text check(length(statement)<=300),
 primary key(booking,day), check((lat is null)=(lng is null)), check(confirmed is not null or (lat is null and ip is null)));
alter table bt_notify.checkins enable row level security;
revoke all on bt_notify.checkins from public,anon,authenticated;

create function bt_notify.checkin_today() returns date language sql stable set search_path to '' as $f$ select (now() at time zone 'America/Santo_Domingo')::date $f$;

-- Reservas confirmadas de hoy: crea su enlace y pone el correo en la cola existente.
create function bt_notify.checkin_prepare() returns void language plpgsql security definer set search_path to '' as $f$
declare d date:=bt_notify.checkin_today(); rev int:=100000+(d-date '2026-01-01');
begin
 delete from bt_notify.jobs where revision between 100000 and rev-1 and state in ('pending','quota');
 with fresh as (
  insert into bt_notify.checkins(booking,day) select o.id,d from bt_notify.orders o
   where o.excursion_date=d and o.stage in ('confirmed','completed') and o.customer_name<>'Prueba Controlada' on conflict do nothing returning booking,link)
 insert into bt_notify.jobs(booking,channel,revision,payload)
  select r.id,'client',rev,jsonb_build_object('kind','checkin','reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',d,'email',r.email,'lang',r.notice_lang,'link',f.link)
  from fresh f join public.beditour_reservations r on r.id=f.booking where r.email like '%_@_%' on conflict do nothing;
end $f$;

create function bt_notify.checkin_rows(d date) returns jsonb language sql stable set search_path to '' as $f$
 select coalesce(jsonb_agg(jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',c.day,'phone',r.whatsapp,'consent',r.whatsapp_opt_in_at is not null,
  'mail',r.email is not null,'lang',r.notice_lang,'link',c.link,'confirmed',c.confirmed,'lat',c.lat,'lng',c.lng) order by r.excursion,r.customer_name,r.reference),'[]')
 from bt_notify.checkins c join public.beditour_reservations r on r.id=c.booking join bt_notify.orders o on o.id=r.id
 where c.day=d and (o.stage in ('confirmed','completed') or c.confirmed is not null)
$f$;

-- Página del cliente. Solo la llama la función excursion-checkin.
create function public.beditour_checkin(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare c bt_notify.checkins; r public.beditour_reservations; can boolean;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into c from bt_notify.checkins where link=(p->>'link')::uuid for update;
 if not found then return null;end if;
 select * into r from public.beditour_reservations where id=c.booking;
 can:=c.confirmed is null and c.day=bt_notify.checkin_today() and r.excursion_date=c.day and exists(select from bt_notify.orders o where o.id=r.id and o.stage in ('confirmed','completed'));
 if p->>'action'='confirm' and can then
  update bt_notify.checkins set confirmed=clock_timestamp(),lat=(p->>'lat')::float8,lng=(p->>'lng')::float8,accuracy=(p->>'accuracy')::int,
   ip=left(p->>'ip',64),agent=left(p->>'agent',300),lang=left(p->>'lang',5),statement=left(p->>'statement',300) where link=c.link returning * into c;
  can:=false;
  begin perform bt_notify.wake('checkin');exception when others then null;end;
 end if;
 return jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',c.day,'lang',r.notice_lang,'open',can,
  'early',c.day>bt_notify.checkin_today(),'confirmed',c.confirmed,'located',c.lat is not null);
end $f$;

-- Avisos de Telegram: lo nuevo se entrega una vez; si Telegram lo rechaza, se libera.
create function public.bt_notify_checkin(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare op text:=p->>'op'; d date:=bt_notify.checkin_today(); fresh jsonb; done jsonb;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if op='take' then
  with u as (update bt_notify.checkins set told=now() where day=d and told is null returning booking)
   select coalesce(jsonb_agg(r.reference),'[]') into fresh from u join public.beditour_reservations r on r.id=u.booking;
  with u as (update bt_notify.checkins set noticed=now() where confirmed is not null and noticed is null and day>=d-1 returning booking)
   select coalesce(jsonb_agg(r.reference),'[]') into done from u join public.beditour_reservations r on r.id=u.booking;
  return jsonb_build_object('day',d,'fresh',fresh,'done',done,'rows',bt_notify.checkin_rows(d));
 elsif op='release' then
  update bt_notify.checkins c set told=case when p->'fresh' ? r.reference then null else told end,noticed=case when p->'done' ? r.reference then null else noticed end
   from public.beditour_reservations r where r.id=c.booking and c.day>=d-1 and (p->'fresh' ? r.reference or p->'done' ? r.reference);
  return 'true'::jsonb;
 elsif op='today' then return jsonb_build_object('day',d,'rows',bt_notify.checkin_rows(d));
 elsif op='proof' then
  return (select jsonb_build_object('reference',r.reference,'customer',r.customer_name,'email',r.email,'phone',r.whatsapp,'tour',r.excursion,'date',r.excursion_date,'people',r.passenger_count,'pickup',r.pickup,'created',r.created_at,
   'total',r.total_usd,'received',r.paypal_received_usd,'received_at',r.paypal_received_at,'capture',r.paypal_capture_id,'policy',r.policy_accepted_at,
   'checks',(select coalesce(jsonb_agg(jsonb_build_object('day',c.day,'confirmed',c.confirmed,'lat',c.lat,'lng',c.lng,'accuracy',c.accuracy,'ip',c.ip,'agent',c.agent,'statement',c.statement) order by c.day),'[]') from bt_notify.checkins c where c.booking=r.id))
   from public.beditour_reservations r where r.reference=p->>'ref');
 end if;
 return null;
end $f$;
revoke all on function bt_notify.checkin_today(),bt_notify.checkin_prepare(),bt_notify.checkin_rows(date),public.beditour_checkin(jsonb),public.bt_notify_checkin(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_checkin(jsonb),public.bt_notify_checkin(jsonb) to service_role;

-- Desde las 5:00 (RD) y resumen a las 18:00, con el Cron existente. Un fallo aquí no detiene los demás avisos.
do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''checkin''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 begin
  if extract(hour from now() at time zone 'America/Santo_Domingo') between 5 and 20 then perform bt_notify.checkin_prepare();end if;
  if exists(select from bt_notify.checkins where (day=bt_notify.checkin_today() and told is null) or (day>=bt_notify.checkin_today()-1 and confirmed is not null and noticed is null))
   and not exists(select from bt_notify.calls where kind='checkin' and made>now()-interval '2 minutes') then perform bt_notify.wake('checkin');end if;
  if extract(hour from now() at time zone 'America/Santo_Domingo') between 18 and 21 and exists(select from bt_notify.checkins where day=bt_notify.checkin_today())
   and not exists(select from bt_notify.calls where kind='checkin_close' and (made at time zone 'America/Santo_Domingo')::date=bt_notify.checkin_today() and (result->>'sent'='true' or made>now()-interval '20 minutes')) then perform bt_notify.wake('checkin_close');end if;
 exception when others then raise warning 'checkin: %',sqlerrm;end;$x$);
end $migration$;
