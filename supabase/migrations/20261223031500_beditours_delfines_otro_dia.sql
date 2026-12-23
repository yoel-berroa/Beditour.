-- Delfines: proponer otro turno de la hoja o, si no hay, otro día (offer_date). La fecha solo cambia cuando el cliente acepta.
create or replace function beditour_private.dolphin_action(p jsonb) returns jsonb
 language plpgsql security definer set search_path to '' as $function$
declare r public.beditour_reservations; op text:=p->>'op'; slot text:=p->>'slot'; d jsonb; svc boolean:=current_setting('role',true)='service_role';
 client boolean:=op in ('track','accept','decline'); rd timestamp:=clock_timestamp() at time zone 'America/Santo_Domingo'; t text; td date; days jsonb;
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
  td:=r.excursion_date;
  if op='approve' and d->>'state'='requested' then slot:=d->>'requested';
  elsif op='propose' and p->>'date' is not null then
   begin td:=(p->>'date')::date; exception when others then raise exception 'INVALID_DATE';end;
   if slot is null or not (d#>'{route,slots}')?slot or td=r.excursion_date or td>rd::date+500
    or (td::text=d->>'offer_date' and slot=d->>'offer') then raise exception 'INVALID_DATE';end if;
   if d#>>'{route,zone}'='Bayahibe' and extract(isodow from td) not in (1,4) then raise exception 'CLOSED_DATE';end if;
   if beditour_private.reason(r.excursion,td,rd,true) is not null or td+(d#>>array['route','slots',slot,'0'])::time<=rd then raise exception 'CLOSED_DATE';end if;
  elsif op='propose' and slot is not null and slot<>d->>'requested' and (slot is distinct from d->>'offer' or d?'offer_date') and (d#>'{route,slots}')?slot then null;
  elsif op='accept' then td:=coalesce((d->>'offer_date')::date,r.excursion_date);
  elsif op not in ('decline','reject') then raise exception 'INVALID_ACTION';end if;
  if op not in ('decline','reject') and
   (beditour_private.reason(r.excursion,td,rd,true) is not null or
    (td+(d#>>array['route','slots',slot,'0'])::time>rd) is not true) then raise exception 'BEDITOUR_CLOSED'; end if;
  t:=case when op in ('reject','decline') then 'rejected' when op='propose' then 'proposed' else 'confirmed' end;
  d:=(d-'offer'-'offer_date')||jsonb_build_object('state',t,'rev',(d->>'rev')::int+1)||
    case when t='confirmed' then jsonb_build_object('final',slot) when t='proposed' then jsonb_build_object('offer',slot) else '{}'::jsonb end||
    case when t='proposed' and td<>r.excursion_date then jsonb_build_object('offer_date',td) else '{}'::jsonb end;
  update public.beditour_reservations set dolphin=d,excursion_date=case when op='accept' then td else excursion_date end,
   reservation_status=case t when 'confirmed' then 'confirmed' when 'rejected' then 'cancelled' else 'pending' end,
   paypal_link=case when payment_method='online' then coalesce(paypal_link,case when t<>'rejected' then gen_random_uuid() end) end where id=r.id returning * into r;
 end if;
 if client then
  return jsonb_build_object('ok',true,'reference',r.reference,'date',r.excursion_date,'hotel',r.pickup,'total',r.total_usd,'paid',r.payment_status='paid',
   'details',d-'cost','link',case when d->>'state' in ('requested','confirmed') and public.beditour_payable(r.paypal_link) then r.paypal_link end);
 end if;
 if op='details' and d->>'state' in ('requested','proposed') then
  select jsonb_agg(x.g order by x.g) into days from (select g::date g from generate_series(greatest(r.excursion_date-4,rd::date),r.excursion_date+14,interval '1 day') g
   where g::date<>r.excursion_date and (d#>>'{route,zone}'<>'Bayahibe' or extract(isodow from g) in (1,4))
    and beditour_private.reason(r.excursion,g::date,rd,true) is null and g::date+(d#>>array['route','slots',d->>'requested','0'])::time>rd order by abs(g::date-r.excursion_date),g limit 8) x;
 end if;
 return jsonb_build_object('ok',true,'ref',r.reference,'hotel',r.pickup,'details',d,'date',r.excursion_date,'paid',r.payment_status='paid','days',coalesce(days,'[]'::jsonb));
end $function$;

do $do$
declare g text:=pg_get_functiondef('beditour_private.dolphin_guard()'::regprocedure); i int; j int;
begin
 i:=position('  if ((d-array[''state''' in g); if i=0 then i:=position('  if (d-array[''state''' in g); end if;
 j:=position('  if new.paypal_state in (''creating''' in g);
 if i=0 or j<i then raise exception 'guarda inesperada'; end if;
 g:=left(g,i-1)||$x$  if (d-array['state','rev','offer','offer_date','final']) is distinct from (old.dolphin-array['state','rev','offer','offer_date','final'])
    or (new.extra_usd,new.group_size,new.pickup,new.payment_method,new.tracking_key,new.origin,new.hotel_zone) is distinct from
       (old.extra_usd,old.group_size,old.pickup,old.payment_method,old.tracking_key,old.origin,old.hotel_zone)
    or new.excursion_date is distinct from (case when old.dolphin->>'state'='proposed' and d->>'state'='confirmed' then coalesce((old.dolphin->>'offer_date')::date,old.excursion_date) else old.excursion_date end)
    or (old.payment_status='paid' and new.payment_status<>'paid') then raise exception 'IMMUTABLE';end if;
  if new.dolphin is distinct from old.dolphin then
   if ((d->>'rev')::int=(old.dolphin->>'rev')::int+1 and old.dolphin->>'state' in ('requested','proposed') and
    case d->>'state'
     when 'proposed' then d#>'{route,slots}' ? (d->>'offer') and
      case when d?'offer_date' then (d->>'offer_date')::date<>old.excursion_date
       and (d#>>'{route,zone}'<>'Bayahibe' or extract(isodow from (d->>'offer_date')::date) in (1,4)) else d->>'offer'<>s end
     when 'confirmed' then d->>'final'=coalesce(old.dolphin->>'offer',s) and not d?'offer_date'
     when 'rejected' then not d?'offer_date' else false end) is not true then raise exception 'INVALID_TRANSITION';end if;
  end if;
$x$||substr(g,j);
 execute g;
end $do$;
