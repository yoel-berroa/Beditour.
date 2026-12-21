-- Dolphin Explorer. Keep provider rates outside the public repository.
set local lock_timeout='4s';
create table beditour_private.dolphin_rates(
 id boolean primary key default true check(id),
 funtastic int not null check(funtastic>=0), explorer int not null check(explorer>=0),
 excellent int not null check(excellent>=0), companion int not null check(companion>=0));
alter table beditour_private.dolphin_rates enable row level security;
revoke all on beditour_private.dolphin_rates from public,anon,authenticated,service_role;
create table beditour_private.dolphin_routes(hotel text primary key, route jsonb not null);
alter table beditour_private.dolphin_routes enable row level security;
revoke all on beditour_private.dolphin_routes from public,anon,authenticated,service_role;
insert into beditour_private.dolphin_routes select * from jsonb_each($hotels${"Aqua":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["09:30","10:40"],"5":["12:00","13:10"]}},"Secrets Excellence":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["09:35","10:40"],"5":["12:05","13:10"]}},"Sirenis":{"zone":"Uvero Alto","meeting":"Meeting Point","slots":{"3":["09:45","10:40"],"5":["12:15","13:10"]}},"Excellence del Carmen":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["09:50","10:40"],"5":["12:20","13:10"]}},"The Finest":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["09:50","10:40"],"5":["12:20","13:10"]}},"Breathless":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Dreams Onyx":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Live Aqua":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Jewel Punta Cana":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Sensatori":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Nickelodeon":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Chic":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:15","10:40"],"5":["12:45","13:10"]}},"Ocean El Faro":{"zone":"Uvero Alto","meeting":"Recepción","slots":{"3":["10:20","10:40"],"5":["12:50","13:10"]}},"Dreams Macao":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["07:35","08:40"],"2":["08:35","09:40"],"3":["09:35","10:40"],"5":["12:05","13:10"]}},"Majestic Mirage":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["07:50","08:40"],"2":["08:50","09:40"],"3":["09:50","10:40"],"5":["12:20","13:10"]}},"Majestic Elegance":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["07:55","08:40"],"2":["08:55","09:40"],"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Majestic Colonial":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["07:55","08:40"],"2":["08:55","09:40"],"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Bahía Príncipe Punta Cana":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Bahía Príncipe Fantasía":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Bahía Príncipe Bávaro":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Bahía Príncipe Aquamarina":{"zone":"Macao / Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Hard Rock":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:40","08:40"],"2":["08:40","09:40"],"3":["09:40","10:40"],"5":["12:10","13:10"]}},"Riu República":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:50","08:40"],"2":["08:50","09:40"],"3":["09:50","10:40"],"5":["12:20","13:10"]}},"Occidental Caribe Grand":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Royalton":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Memories":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Royalton Bávaro":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:15","08:40"],"2":["09:15","09:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}},"Riu Bambu":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:35","08:40"],"2":["08:35","09:40"],"3":["09:35","10:40"],"5":["12:05","13:10"]}},"RIU Palace Punta Cana":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:40","08:40"],"2":["08:40","09:40"],"3":["09:40","10:40"],"5":["12:10","13:10"]}},"Meeting Point Riu":{"zone":"Bávaro","meeting":"Meeting Point","slots":{"1":["07:45","08:40"],"2":["08:45","09:40"],"3":["09:45","10:40"],"5":["12:15","13:10"]}},"Riu Naiboa":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:45","08:40"],"2":["08:45","09:40"],"3":["09:45","10:40"],"5":["12:15","13:10"]}},"Riu Palace Bávaro":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:50","08:40"],"2":["08:50","09:40"],"3":["09:50","10:40"],"5":["12:20","13:10"]}},"Iberostar Punta Cana":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Iberostar Dominicana":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Iberostar Bávaro":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Iberostar Grand":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Urban Whalas":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:20","08:40"],"2":["09:20","09:40"],"3":["10:20","10:40"],"5":["12:50","13:10"]}},"Punta Cana Princess":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:15","08:40"],"2":["08:15","09:40"],"3":["09:15","10:40"],"5":["11:45","13:10"]}},"VICK":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:20","08:40"],"2":["08:20","09:40"],"3":["09:20","10:40"],"5":["11:50","13:10"]}},"Ocean Blue":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:30","08:40"],"2":["08:30","09:40"],"3":["09:30","10:40"],"5":["12:00","13:10"]}},"Caribe Club Princess":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:40","08:40"],"2":["08:40","09:40"],"3":["09:40","10:40"],"5":["12:10","13:10"]}},"Paradisus":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:55","08:40"],"2":["08:55","09:40"],"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Princess Bávaro":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Occidental Punta Cana":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Palladium Royal":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:50","08:40"],"2":["08:50","09:40"],"3":["09:50","10:40"],"5":["12:20","13:10"]}},"Palladium TRS Turquesa":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["07:50","08:40"],"2":["08:50","09:40"],"3":["09:50","10:40"],"5":["12:20","13:10"]}},"Palladium Punta Cana":{"zone":"Bávaro","meeting":"Casino","slots":{"1":["07:55","08:40"],"2":["08:55","09:40"],"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Palladium Palace":{"zone":"Bávaro","meeting":"Casino","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Palladium Bávaro":{"zone":"Bávaro","meeting":"Meeting Point","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Vista Sol":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:15","08:40"],"2":["09:15","09:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}},"Presidential Suites":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:15","08:40"],"2":["09:15","09:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}},"Impressive Bávaro":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Impressive Premium":{"zone":"Bávaro","meeting":"Barrera","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Whalas Bávaro":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Secrets Royal":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Dreams Royal":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:10","08:40"],"2":["09:10","09:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Lopesan":{"zone":"Bávaro","meeting":"Meeting Point","slots":{"1":["08:20","08:40"],"2":["09:20","09:40"],"3":["10:20","10:40"],"5":["12:50","13:10"]}},"Meliá Punta Cana":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Meliá Caribe":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:00","08:40"],"2":["09:00","09:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Palma Real":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Garden Suites":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Falcon’s Resort":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Barceló Bávaro Beach":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:15","08:40"],"2":["09:15","09:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}},"Barceló Palace":{"zone":"Bávaro","meeting":"Recepción","slots":{"1":["08:20","08:40"],"2":["09:20","09:40"],"3":["10:20","10:40"],"5":["12:50","13:10"]}},"Catalonia Bávaro/Royal":{"zone":"Cabeza de Toro","meeting":"Recepción","slots":{"1":["08:30","08:40"],"2":["09:30","09:40"],"3":["10:30","10:40"],"5":["13:00","13:10"]}},"Serenade":{"zone":"Cabeza de Toro","meeting":"Recepción","slots":{"1":["08:40","08:40"],"2":["09:40","09:40"],"3":["10:40","10:40"],"5":["13:10","13:10"]}},"Radisson Blue":{"zone":"Cabeza de Toro","meeting":"Recepción","slots":{"1":["08:40","08:40"],"2":["09:40","09:40"],"3":["10:40","10:40"],"5":["13:10","13:10"]}},"Belive":{"zone":"Cabeza de Toro","meeting":"Recepción","slots":{"1":["08:30","08:45"],"2":["09:30","09:40"],"3":["10:30","10:40"],"5":["13:00","13:15"]}},"Jewel Palm Beach":{"zone":"Cabeza de Toro","meeting":"Recepción","slots":{"1":["08:35","08:45"],"2":["09:35","09:40"],"3":["10:35","10:40"],"5":["13:05","13:15"]}},"Dreams Flora":{"zone":"Cabeza de Toro","meeting":"Recepción","slots":{"1":["08:20","08:45"],"2":["09:20","09:40"],"3":["10:20","10:40"],"5":["12:50","13:15"]}},"Sanctuary Cap Cana":{"zone":"Cap Cana","meeting":"Recepción","slots":{"1":["07:55","08:40"],"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Margaritaville":{"zone":"Cap Cana","meeting":"Recepción","slots":{"1":["08:00","08:40"],"3":["10:00","10:40"],"5":["12:30","13:10"]}},"Secrets Cap Cana":{"zone":"Cap Cana","meeting":"Recepción","slots":{"1":["08:05","08:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Hyatt Ziva Zilara":{"zone":"Cap Cana","meeting":"Recepción","slots":{"1":["08:10","08:40"],"3":["10:10","10:40"],"5":["12:40","13:10"]}},"Sport Illustrated (ex Ancora)":{"zone":"Cap Cana","meeting":"Recepción","slots":{"1":["08:15","08:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}},"TRS Cap Cana":{"zone":"Cap Cana","meeting":"Recepción","slots":{"1":["08:15","08:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}},"Club Med":{"zone":"Punta Cana","meeting":"Main gate","slots":{"1":["07:55","08:40"],"2":["08:55","09:40"],"3":["09:55","10:40"],"5":["12:25","13:10"]}},"Tortuga Bay":{"zone":"Punta Cana","meeting":"Recepción","slots":{"1":["08:05","08:40"],"2":["09:05","09:40"],"3":["10:05","10:40"],"5":["12:35","13:10"]}},"Westin":{"zone":"Punta Cana","meeting":"Recepción","slots":{"1":["08:15","08:40"],"2":["09:15","09:40"],"3":["10:15","10:40"],"5":["12:45","13:10"]}}}$hotels$::jsonb);
insert into beditour_private.cutoffs(tour,closing) values('Delfines en Punta Cana','23:59');
alter table public.beditour_reservations add column dolphin jsonb, add column dolphin_fee numeric(12,2) check(dolphin_fee>=0);
create index beditour_dolphin_created on public.beditour_reservations(created_at) where dolphin is not null;
-- Preserve the exact prior checks for every other tour. The trigger computes quantities and price.
do $$
declare c text; e text;
begin
 foreach c in array array['beditour_tours','beditour_group','beditour_pricing','beditour_reservations_extra_usd_check'] loop
  select pg_get_expr(conbin,conrelid) into strict e from pg_constraint where conname=c and conrelid='public.beditour_reservations'::regclass;
  execute format('alter table public.beditour_reservations drop constraint %I, add constraint %I check (excursion=''Delfines en Punta Cana'' or (%s))',c,c,e);
 end loop;
end $$;
alter table public.beditour_reservations add constraint dolphin_state check (
 case when excursion='Delfines en Punta Cana' then (
  dolphin is not null and origin='Punta Cana' and tracking_key is not null and not late and late_token is null
  and adults=0 and children=0 and infants=0 and adult_rate_usd=0 and child_rate_usd=0
  and group_size between 1 and 1000 and extra_usd>0 and payment_method in ('online','cash')
  and (dolphin_fee is null or paypal_state='paid')
  and case dolphin->>'state'
   when 'confirmed' then reservation_status in ('confirmed','completed') and
     (payment_method='online')=(paypal_link is not null) and
     (payment_method='cash' or payment_status='pending' or paypal_state is not distinct from 'paid')
   else (dolphin->>'state') in ('requested','proposed','rejected') and
    reservation_status=case when dolphin->>'state'='rejected' then 'cancelled' else 'pending' end
    and paypal_link is null and paypal_state is null and payment_status='pending' and dolphin_fee is null end
 ) is true else dolphin is null and dolphin_fee is null end);
create function beditour_private.dolphin_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare d jsonb:=new.dolphin; q jsonb:=d->'qty'; route jsonb; prices beditour_private.dolphin_rates; s text:=d->>'requested'; cost int;
begin
 if tg_op='INSERT' then
  select r.route into strict route from beditour_private.dolphin_routes r where hotel=new.pickup;
  select * into strict prices from beditour_private.dolphin_rates;
  if jsonb_typeof(q) is distinct from 'array' or jsonb_array_length(q)<>5 or
   exists(select from jsonb_array_elements(q) n where jsonb_typeof(n)<>'number' or n::text!~'^[0-9]{1,4}$')
   or not coalesce(route->'slots'?s,false) or (d->>'method' in ('card','paypal') and new.payment_method='online'
    or d->>'method'='cash' and new.payment_method='cash') is not true or new.paypal_link is not null
   then raise exception 'INVALID_DOLPHIN_REQUEST';end if;
  new.extra_usd:=110*((q->>0)::int+(q->>1)::int)+199*(q->>2)::int+35*(q->>3)::int;
  new.group_size:=(select sum(v::int) from jsonb_array_elements_text(q) v);
  cost:=(q->>0)::int*prices.funtastic+(q->>1)::int*prices.explorer+(q->>2)::int*prices.excellent+(q->>3)::int*prices.companion;
  new.hotel_zone:=route->>'zone';
  new.dolphin:=jsonb_build_object('qty',q,'requested',s,'method',d->>'method','state','requested','rev',0,'cost',cost,'route',route);
  new.reservation_status:='pending';new.tracking_key:=gen_random_uuid();
 else
  if (d-array['state','rev','offer','final']) is distinct from (old.dolphin-array['state','rev','offer','final'])
    or (new.extra_usd,new.group_size,new.pickup,new.excursion_date,new.payment_method,new.tracking_key) is distinct from
       (old.extra_usd,old.group_size,old.pickup,old.excursion_date,old.payment_method,old.tracking_key)
    or (old.payment_status='paid' and new.payment_status<>'paid') then raise exception 'IMMUTABLE';end if;
  if new.dolphin is distinct from old.dolphin then
   if ((d->>'rev')::int=(old.dolphin->>'rev')::int+1 and old.dolphin->>'state' in ('requested','proposed') and
    case d->>'state'
     when 'proposed' then d#>'{route,slots}' ? (d->>'offer') and d->>'offer'<>s
     when 'confirmed' then d->>'final'=coalesce(old.dolphin->>'offer',s)
     when 'rejected' then true else false end) is not true then raise exception 'INVALID_TRANSITION';end if;
  end if;
  if new.paypal_state in ('creating','created','capturing') and (new.excursion_date+(d#>>array['route','slots',d->>'final','0'])::time)<=clock_timestamp() at time zone 'America/Santo_Domingo' then raise exception 'BEDITOUR_CLOSED';end if;
 end if;
 return new;
end $$;
revoke all on function beditour_private.dolphin_guard() from public,anon,authenticated;
create trigger beditour_dolphin_guard before insert or update on public.beditour_reservations
 for each row when (new.excursion='Delfines en Punta Cana') execute function beditour_private.dolphin_guard();

-- The deadline applies to requests. A confirmed guest can settle before the scheduled pickup.
do $$ declare src text;
begin
 select pg_get_functiondef('beditour_private.booking_guard()'::regprocedure) into src;
 if strpos(src,'new.excursion_date,rd,new.late)')=0 then raise exception 'check guard';end if;
 execute replace(src,'new.excursion_date,rd,new.late)','new.excursion_date,rd,new.late or (tg_op=''UPDATE'' and new.excursion=''Delfines en Punta Cana''))');
 select pg_get_functiondef('bt_growth.signal(jsonb)'::regprocedure) into src;
 if strpos(src,'''/buggy'',''/barco-privado''')=0 then raise exception 'check inventory';end if;
 execute replace(replace(src,'''/buggy'',''/barco-privado''','''/buggy'',''/delfines-punta-cana'',''/barco-privado'''),
   'case p when ''/saona-vip-4-playas''','case p when ''/delfines-punta-cana'' then ''Delfines en Punta Cana'' when ''/saona-vip-4-playas''');
end $$;
create or replace function public.beditour_payable(p_link uuid) returns boolean language sql set search_path='' as $$
 select exists(select from public.beditour_reservations r where paypal_link=p_link and payment_method='online' and
  ((availability is null and reservation_status='confirmed') or (availability='approved' and reservation_status='pending'))
  and payment_status='pending' and paypal_received_usd is null and
  (dolphin is null or (dolphin->>'state'='confirmed' and
    excursion_date+(dolphin#>>array['route','slots',dolphin->>'final','0'])::time>clock_timestamp() at time zone 'America/Santo_Domingo'))
  and beditour_private.reason(excursion,excursion_date,clock_timestamp() at time zone 'America/Santo_Domingo',late or dolphin is not null) is null)
$$;

-- Serialize decisions on the booking. The client capability can only read or answer the current offer.
create function beditour_private.dolphin_action(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.beditour_reservations; op text:=p->>'op'; slot text:=p->>'slot'; d jsonb; svc boolean:=current_setting('role',true)='service_role';
 client boolean:=op in ('track','accept','decline'); rd timestamp; t text;
begin
 if client then
  if not svc then raise insufficient_privilege;end if;
  select * into strict r from public.beditour_reservations where tracking_key=(p->>'track')::uuid and dolphin is not null for update;
 else
  if not svc and not beditour_private.is_admin() then raise insufficient_privilege;end if;
  select * into strict r from public.beditour_reservations where reference=p->>'ref' and dolphin is not null for update;
 end if;
 d:=r.dolphin;
 if op not in ('track','details') then
  if (d->>'rev')::int is distinct from (p->>'rev')::int or d->>'state' not in ('requested','proposed') then raise exception 'STALE';end if;
  if op in ('accept','decline') and (d->>'state'<>'proposed' or slot is distinct from d->>'offer') then raise exception 'STALE';end if;
  if op='approve' and d->>'state'='requested' then slot:=d->>'requested';
  elsif op='propose' and slot is not null and slot<>d->>'requested' and slot is distinct from d->>'offer' and (d#>'{route,slots}')?slot then null;
  elsif op not in ('accept','decline','reject') then raise exception 'INVALID_ACTION';end if;
  rd:=clock_timestamp() at time zone 'America/Santo_Domingo';
  if op not in ('decline','reject') and
   (beditour_private.reason(r.excursion,r.excursion_date,rd,true) is not null or
    (r.excursion_date+(d#>>array['route','slots',slot,'0'])::time>rd) is not true) then raise exception 'BEDITOUR_CLOSED'; end if;
  t:=case when op in ('reject','decline') then 'rejected' when op='propose' then 'proposed' else 'confirmed' end;
  d:=(d-'offer')||jsonb_build_object('state',t,'rev',(d->>'rev')::int+1)||
    case when t='confirmed' then jsonb_build_object('final',slot) when t='proposed' then jsonb_build_object('offer',slot) else '{}'::jsonb end;
  update public.beditour_reservations set dolphin=d,reservation_status=case t when 'confirmed' then 'confirmed' when 'rejected' then 'cancelled' else 'pending' end,
   paypal_link=case when t='confirmed' and payment_method='online' then gen_random_uuid() end where id=r.id returning * into r;
 end if;
 if client then
  return jsonb_build_object('ok',true,'reference',r.reference,'date',r.excursion_date,'hotel',r.pickup,'total',r.total_usd,'paid',r.payment_status='paid',
   'details',d-'cost','link',case when d->>'state'='confirmed' and public.beditour_payable(r.paypal_link) then r.paypal_link end);
 end if;
 return jsonb_build_object('ok',true,'ref',r.reference,'hotel',r.pickup,'details',d,'date',r.excursion_date);
end $$;
revoke all on function beditour_private.dolphin_action(jsonb) from public,anon;
grant execute on function beditour_private.dolphin_action(jsonb) to authenticated,service_role;
create function public.bt_notify_dolphin(p jsonb) returns jsonb language sql security invoker set search_path='' as $$select beditour_private.dolphin_action(p)$$;
revoke all on function public.bt_notify_dolphin(jsonb) from public,anon;
grant execute on function public.bt_notify_dolphin(jsonb) to authenticated,service_role;

-- Preserve the three existing delivery lanes, quotas, retries and recovery job.
alter table bt_notify.jobs add column revision int not null default 0,
 drop constraint jobs_booking_channel_key, add constraint jobs_booking_channel_key unique(booking,channel,revision);
create function bt_notify.dolphin_payload(r public.beditour_reservations,channel text) returns jsonb
 language sql set search_path='' as $$
 select jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'origin',r.origin,'date',r.excursion_date,'pickup',r.pickup,
 'phone',r.whatsapp,'email',r.email,'people',r.passenger_count,'total',r.total_usd,'method',r.dolphin->>'method','paid',r.payment_status,
 'status',r.reservation_status,'created',r.created_at,'lang',r.notice_lang,'consent',r.whatsapp_opt_in_at is not null,
 'dolphin',case when channel='client' then r.dolphin-'cost' else r.dolphin end,
 'track',case when channel='client' then r.tracking_key end)
$$;
revoke all on function bt_notify.dolphin_payload(public.beditour_reservations,text) from public,anon,authenticated;
grant execute on function bt_notify.dolphin_payload(public.beditour_reservations,text) to service_role;
create function bt_notify.dolphin_event() returns trigger language plpgsql security definer set search_path='' as $$
declare v int:=(new.dolphin->>'rev')::int; s text:=new.dolphin->>'final';
begin
 if tg_op='UPDATE' and new.dolphin=old.dolphin and new.payment_status=old.payment_status then return new;end if;
 if s is not null and new.payment_status='pending' then
  insert into bt_notify.contact(booking,pickup_time,meeting) values(new.id,(new.dolphin#>>array['route','slots',s,'0'])::time,new.dolphin#>>'{route,meeting}')
   on conflict(booking) do update set pickup_time=excluded.pickup_time,meeting=excluded.meeting,rev=bt_notify.contact.rev+1;
 end if;
 if new.payment_status='paid' then v:=v+1;end if;
 insert into bt_notify.jobs(booking,channel,revision,payload)
 select new.id,c,v,bt_notify.dolphin_payload(new,c) from unnest(array['admin','client','telegram']) c;
 if tg_op='UPDATE' then
  begin perform bt_notify.wake('drain'); exception when others then null;end;
 end if;
 return new;
end $$;
revoke all on function bt_notify.dolphin_event() from public,anon,authenticated;
-- Alphabetically before bt_notify_enqueue, whose insert already ignores conflicts.
create trigger bt_dolphin_events after insert or update on public.beditour_reservations
 for each row when(new.dolphin is not null) execute function bt_notify.dolphin_event();
do $$ declare src text;
begin
 select pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure) into src;
 if strpos(src,'payload=coalesce(payload,datum)')=0 then raise exception 'verify claim';end if;
 execute replace(src,'payload=coalesce(payload,datum)','payload=coalesce(payload,(select bt_notify.dolphin_payload(r,j.channel) from public.beditour_reservations r where r.id=j.booking and r.dolphin is not null),datum)');
 select pg_get_functiondef('bt_notify.manage(jsonb)'::regprocedure) into src;
 if strpos(src,'where booking=b and channel=p->>''channel''')=0 then raise exception 'verify manage';end if;
 if strpos(src,'update bt_notify.contact set contacted=')=0 then raise exception 'check contact';end if;
 src:=replace(src,'update bt_notify.contact set contacted=', $guard$
  if exists(select 1 from public.beditour_reservations r where r.id=b and r.dolphin is not null) then
    if op in ('time','meeting') then raise exception 'USE_DOLPHIN_SLOTS';end if;
    select a.pickup_time,a.meeting into c.pickup_time,c.meeting from bt_notify.contact a where a.booking=b;
  end if;
  update bt_notify.contact set contacted=$guard$);
 src:=replace(src,'payload=null,first_try=null','payload=case when payload ? ''dolphin'' then payload end,first_try=null');
 execute replace(replace(src,'where booking=b and channel=p->>''channel''',
   'where booking=b and channel=p->>''channel'' and revision=coalesce((p->>''revision'')::int,(select max(x.revision) from bt_notify.jobs x where x.booking=b and x.channel=p->>''channel''))'),
   '''channel'',channel,''state'',state','''channel'',channel,''revision'',revision,''state'',state');
end $$;
notify pgrst,'reload schema';
