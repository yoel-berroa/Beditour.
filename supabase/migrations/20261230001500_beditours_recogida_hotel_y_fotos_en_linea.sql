-- Orden del propietario, 29-dic-2026. 1) Si pone lobby o entrada principal, la recogida es en el hotel aunque el cliente eligiera el muelle.
-- 2) Selfie del cliente y foto del guía solo cuando se pagó en línea (tarjeta o PayPal); en efectivo basta el check-in.
create or replace function bt_notify.paid_online(r public.beditour_reservations) returns boolean language sql stable set search_path to '' as $f$
 select coalesce(r.payment_method in ('online','card') or r.paypal_capture_id is not null,false) $f$;
-- El precio no se toca: desde Bayahibe y Santo Domingo el traslado tiene otro precio, y ahí solo cambia el texto.
create or replace function bt_notify.hotel_pickup(b uuid,exact text) returns void language plpgsql set search_path to '' as $f$
declare h text; begin
 select coalesce(case when trim(exact)!~*'^(https?:|muelle)' then nullif(trim(exact),'') end,nullif(trim(substring(r.notes from 'Hotel indicado por el cliente: ([^\n·]+)')),'')) into h
  from public.beditour_reservations r where r.id=b and r.pickup like 'Muelle%' and r.dolphin is null and r.reservation_status<>'cancelled';
 if h is null then return;end if;
 update public.beditour_reservations r set pickup=left(h,200),transport=case when r.origin='Punta Cana' then 'pickup' else r.transport end,
  notes=regexp_replace(regexp_replace(r.notes,'( · )?Hotel indicado por el cliente: [^\n·]+',''),'Transporte: [^\n]*','Transporte: recogida en el hotel, corregido por Beditours.') where r.id=b;
end $f$;
revoke all on function bt_notify.paid_online(public.beditour_reservations),bt_notify.hotel_pickup(uuid,text) from public,anon,authenticated;
do $m$
declare d text;n text;
begin
 d:=pg_get_functiondef('bt_notify.manage(jsonb)'::regprocedure);
 n:=replace(d,E'where booking=b for update;\n  if op=''edit'' then',E'where booking=b for update;\n  if op=''spot'' or op=''edit'' and nullif(p->>''spot'','''') is not null then perform bt_notify.hotel_pickup(b,coalesce(nullif(trim(p->>''meeting''),''''),c.meeting));end if;\n  if op=''edit'' then');
 if n=d then raise exception 'manage';end if;execute n;
 d:=pg_get_functiondef('public.bt_notify_driver(jsonb)'::regprocedure);
 n:=replace(d,'''Hotel o dirección: ''||r.pickup,','''Hotel o dirección: ''||case when r.pickup not like ''Muelle%'' or c.meeting is null then r.pickup end,');
 if n=d then raise exception 'driver1';end if;d:=n;
 n:=replace(d,'''people'',people,''hotel'',r.pickup,','''people'',people,''hotel'',case when r.pickup like ''Muelle%'' then coalesce(c.meeting,r.pickup) else r.pickup end,');
 if n=d then raise exception 'driver2';end if;d:=n;
 n:=replace(d,E' units:=case when r.dolphin',E' if c.pickup_spot is not null and r.pickup like ''Muelle%'' then warn:=warn||''Falta el nombre del hotel: escríbelo en «Punto de encuentro exacto».''::text;end if;\n units:=case when r.dolphin');
 if n=d then raise exception 'driver3';end if;execute n;
 d:=pg_get_functiondef('public.beditour_checkin(jsonb)'::regprocedure);
 n:=replace(d,'''camera'',c.confirmed is not null','''camera'',bt_notify.paid_online(r) and c.confirmed is not null');
 if n=d then raise exception 'checkin';end if;execute n;
 d:=pg_get_functiondef('public.beditour_trip_photo(jsonb)'::regprocedure);
 n:=replace(d,E'where id=c.booking;\n',E'where id=c.booking;\n if not bt_notify.paid_online(r) then return null;end if;\n');
 if n=d then raise exception 'photo';end if;execute n;
 d:=pg_get_functiondef('bt_notify.checkin_rows(date)'::regprocedure);
 n:=replace(d,'''guide'',c.guide,','''photos'',bt_notify.paid_online(r),''guide'',case when bt_notify.paid_online(r) then c.guide end,');
 if n=d then raise exception 'rows';end if;execute n;
end $m$;
