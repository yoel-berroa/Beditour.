-- Propietario confirmó explícitamente el 20/12/2026: 999 cupos, 23:59, 25/12 y 1/1, alta directa y actualización de Supabase; conservar tours existentes.
set local lock_timeout = '3s';
set local statement_timeout = '30s';
-- Saona Vip 4 playas: independent regular tour, shared price and booking policy.
alter table public.beditour_reservations drop constraint beditour_tours, add constraint beditour_tours CHECK ((excursion = ANY (ARRAY['Isla Saona'::text, 'Saona Vip 4 playas'::text, 'Isla Catalina'::text, 'Santo Domingo'::text, 'Samaná'::text, 'Buggy'::text, 'Lancha privada'::text, 'Barco privado'::text]))), drop constraint beditour_pricing, add constraint beditour_pricing CHECK ((
CASE
    WHEN (excursion = 'Saona Vip 4 playas'::text) THEN ((origin = ANY (ARRAY['Punta Cana'::text,'Bayahibe'::text])) AND adult_rate_usd=105 AND child_rate_usd=70 AND extra_usd=0 AND adults+children+infants<=999)
    WHEN (excursion = 'Isla Saona'::text) THEN ((extra_usd = 0) AND (((origin = 'Santo Domingo'::text) AND ((adults + children) >= 6) AND (adult_rate_usd = 95) AND (child_rate_usd = 65)) OR ((origin <> 'Santo Domingo'::text) AND (adult_rate_usd = 65) AND (child_rate_usd = 45))))
    WHEN (excursion = ANY (ARRAY['Isla Catalina'::text, 'Santo Domingo'::text])) THEN ((origin = ANY (ARRAY['Punta Cana'::text, 'Bayahibe'::text])) AND (adult_rate_usd = 65) AND (child_rate_usd = 45) AND (extra_usd =
    CASE
        WHEN (origin = 'Bayahibe'::text) THEN 30
        ELSE 0
    END))
    WHEN (excursion = 'Samaná'::text) THEN ((origin = 'Punta Cana'::text) AND (adult_rate_usd = 125) AND (child_rate_usd = 70) AND (extra_usd = 0))
    WHEN (excursion = 'Buggy'::text) THEN ((origin = 'Punta Cana'::text) AND (extra_usd = ((buggy_double * 75) + (buggy_family * 120))))
    WHEN (excursion = 'Lancha privada'::text) THEN ((origin = 'Bayahibe'::text) AND ((group_size >= 2) AND (group_size <= 16)) AND (extra_usd =
    CASE
        WHEN (group_size <= 4) THEN 1050
        WHEN (group_size <= 8) THEN 1995
        WHEN (group_size <= 12) THEN 2995
        ELSE 3995
    END))
    WHEN (excursion = 'Barco privado'::text) THEN ((origin = 'Bayahibe'::text) AND ((group_size >= 1) AND (group_size <= 60)) AND (extra_usd =
    CASE
        WHEN (group_size <= 10) THEN 2565
        WHEN (group_size <= 20) THEN 3675
        WHEN (group_size <= 30) THEN 4785
        WHEN (group_size <= 40) THEN 5895
        WHEN (group_size <= 50) THEN 6995
        ELSE 7995
    END))
    ELSE false
END IS TRUE));
insert into beditour_private.cutoffs(tour,closing) values ('Saona Vip 4 playas','23:59') on conflict(tour) do nothing;
CREATE OR REPLACE FUNCTION beditour_private.reason(t text, d date, rd timestamp without time zone, exceptional boolean DEFAULT false)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare cutoff time;
begin
 select closing into strict cutoff from beditour_private.cutoffs where tour=t;
 if d is null or d<rd::date then return 'past'; end if;
 if t not in ('Lancha privada','Barco privado') and
   (to_char(d,'MM-DD') in ('12-25','01-01') or (t='Isla Catalina' and extract(isodow from d)>5)
    or (t='Saona Vip 4 playas' and extract(isodow from d) not in (1,3,5)) or (t='Samaná' and extract(isodow from d)=7)) then return 'schedule'; end if;
 if exists(select from beditour_private.blocks where tour=t and day=d) then return 'blocked'; end if;
 if not coalesce(exceptional,false) and rd >= (d-1)+cutoff then return 'cutoff'; end if;
 return null;
end $function$
;
CREATE OR REPLACE FUNCTION beditour_private.enforce_tour_calendar()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  md integer := extract(month from new.excursion_date)::integer*100 + extract(day from new.excursion_date)::integer;
  dow_iso integer := extract(isodow from new.excursion_date)::integer;
  holiday boolean := md in (101,1225);
begin
  if tg_argv[0]='capacity' then
    if holiday then new.sales_open:=false; end if;
    return new;
  end if;
  if new.excursion not in ('Isla Saona','Saona Vip 4 playas','Isla Catalina','Santo Domingo','Samaná','Buggy') then return new; end if;
  if new.reservation_status='cancelled' then return new; end if;
  if tg_op='UPDATE' then
    if new.excursion_date is not distinct from old.excursion_date and new.excursion is not distinct from old.excursion
        and new.reservation_status is not distinct from old.reservation_status
        and (new.paypal_state is not distinct from old.paypal_state or coalesce(new.paypal_state,'') not in ('creating','created','capturing'))
    then return new; end if;
  end if;
  if holiday or (new.excursion='Saona Vip 4 playas' and dow_iso not in (1,3,5)) or (new.excursion='Isla Catalina' and dow_iso in (6,7)) or (new.excursion='Samaná' and dow_iso=7) then
    raise exception using errcode='P0001',message='BEDITOUR_NO_AVAILABILITY',detail='Fecha fuera del calendario de salidas';
  end if;
  return new;
end;
$function$
;
-- Independent inventory; lock the relevant dates to prevent concurrent overbooking.
create or replace function beditour_private.vip_capacity_guard()
returns trigger language plpgsql set search_path to '' as $$
declare occupied bigint; old_seats integer:=0; new_seats integer;
begin
 if new.excursion <> 'Saona Vip 4 playas' then return new; end if;
 if tg_op='UPDATE' then
   if old.excursion_date<>new.excursion_date then
     perform pg_catalog.pg_advisory_xact_lock(20261220,least(old.excursion_date,new.excursion_date)-date '2000-01-01');
     perform pg_catalog.pg_advisory_xact_lock(20261220,greatest(old.excursion_date,new.excursion_date)-date '2000-01-01');
   else
     perform pg_catalog.pg_advisory_xact_lock(20261220,new.excursion_date-date '2000-01-01');
     if old.reservation_status<>'cancelled' then old_seats:=old.adults+old.children+old.infants; end if;
   end if;
 else perform pg_catalog.pg_advisory_xact_lock(20261220,new.excursion_date-date '2000-01-01'); end if;
 if new.reservation_status='cancelled' then return new; end if;
 new_seats:=new.adults+new.children+new.infants;
 if new_seats<=old_seats then return new; end if;
 select coalesce(sum(adults+children+infants),0) into occupied from public.beditour_reservations
 where excursion='Saona Vip 4 playas' and excursion_date=new.excursion_date and reservation_status<>'cancelled' and id<>new.id;
 if occupied+new_seats>999 then raise exception using errcode='P0001',message='BEDITOUR_NO_AVAILABILITY'; end if;
 return new;
end $$;
revoke all on function beditour_private.vip_capacity_guard() from public,anon,authenticated;
create trigger beditour_vip_capacity_guard before insert or update of excursion_date,adults,children,infants,reservation_status on public.beditour_reservations
 for each row execute function beditour_private.vip_capacity_guard();
CREATE OR REPLACE FUNCTION bt_growth.signal(ev jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s uuid; p text:=ev->>'page'; k text:=ev->>'event'; ch text:=ev->>'channel'; lng text:=ev->>'lang';
  d date:=(now() at time zone 'America/Santo_Domingo')::date; a text; level_no int; q int; ride uuid; active boolean;
begin
 if octet_length(ev::text)>650 or jsonb_typeof(ev)<>'object' or
    ev-array['session','page','event','channel','lang','mobile','proof','ref','lcp','inp','cls']::text[]<>'{}'::jsonb or
    (ev->>'session') is null or (ev->>'session') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p is null or p not in ('/','/guias','/guia-saona-o-catalina','/guia-excursiones-punta-cana-en-familia','/guia-que-ver-en-santo-domingo',
      '/guia-recogida-punta-cana-bayahibe','/guia-samana-o-santo-domingo','/isla-saona','/saona-vip-4-playas','/isla-catalina','/santo-domingo','/samana','/buggy','/barco-privado','/lancha-privada')
    or k is null or k not in ('view','start','submit','registered','contact','vitals','guide_click')
    or ch is null or ch not in ('direct','google','bing','search','social','chatgpt','perplexity','claude','gemini','copilot','other','paid')
    or lng is null or lng not in ('es','en','de','pt','fr','it','other') or jsonb_typeof(ev->'mobile') is distinct from 'boolean'
 then return '{}'::jsonb; end if;
 select experiment is not null and stopped is null into active from bt_growth.config where enabled;
 if not found then return '{}'::jsonb; end if;
 s:=(ev->>'session')::uuid;
 insert into bt_growth.usage values(d,1) on conflict(day) do update set signals=bt_growth.usage.signals+1 where bt_growth.usage.signals<3500 returning signals into q;
 if not found then return '{}'::jsonb; end if;
 if k='view' then
  insert into bt_growth.sessions(sid,channel,lang,mobile,landing) values(s,ch,lng,(ev->>'mobile')::boolean,p) on conflict do nothing;
 end if;
 update bt_growth.sessions set events=events+1,
  arm=case when active and p='/guias' and k='view' and arm is null then (case when random()<0.5 then 'A' else 'B' end) else arm end,
  guide_click=guide_click or (k='guide_click' and p='/guias' and arm is not null)
 where sid=s and events<32 and first_seen>now()-interval '6 hours' returning arm into a;
 if not found then return '{}'::jsonb; end if;
 level_no:=case k when 'start' then 2 when 'submit' then 3 else 1 end;
 if k='registered' and (ev->>'proof') ~ '^[0-9a-f-]{36}$' then
  select r.id into ride from public.beditour_reservations r where request_id=(ev->>'proof')::uuid and reference=ev->>'ref'
  and created_at>now()-interval '10 minutes' and r.excursion=case p when '/saona-vip-4-playas' then 'Saona Vip 4 playas' when '/isla-saona' then 'Isla Saona' when '/isla-catalina' then 'Isla Catalina'
  when '/santo-domingo' then 'Santo Domingo' when '/samana' then 'Samaná' when '/buggy' then 'Buggy' when '/barco-privado' then 'Barco privado' when '/lancha-privada' then 'Lancha privada' end;
  if ride is not null then
    insert into bt_growth.attribution(booking,sid) values(ride,s) on conflict do nothing;
    if found then level_no:=4; end if;
  end if;
 end if;
 insert into bt_growth.pages(sid,page,stage,contact,lcp,cls,inp)
 values(s,p,level_no,k='contact',
  case when k='vitals' and (ev->>'lcp')::integer between 1 and 90000 then (ev->>'lcp')::integer end,
  case when k='vitals' and (ev->>'cls')::numeric between 0 and 10 then round((ev->>'cls')::numeric,3) end,
  case when k='vitals' and (ev->>'inp')::integer between 1 and 60000 then (ev->>'inp')::integer end)
 on conflict(sid,page) do update set stage=greatest(excluded.stage,bt_growth.pages.stage),contact=excluded.contact or bt_growth.pages.contact,
  lcp=coalesce(excluded.lcp,bt_growth.pages.lcp),cls=coalesce(excluded.cls,bt_growth.pages.cls),inp=coalesce(excluded.inp,bt_growth.pages.inp);
 return jsonb_build_object('arm',case when active and p='/guias' then a end);
exception when data_exception then return '{}'::jsonb;
end $function$
;
