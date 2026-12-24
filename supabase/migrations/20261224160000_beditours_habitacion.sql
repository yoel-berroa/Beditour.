-- Número de habitación opcional, para la recogida. Solo lo ven el propietario y el chofer.
-- reservations.room es lo que escribió el cliente; contact.room, lo que agrega o corrige el propietario (tiene prioridad).
alter table public.beditour_reservations add column room text constraint beditour_room check (length(room) between 1 and 20);
grant select (room) on public.beditour_reservations to authenticated;
alter table bt_notify.contact add column room text constraint contact_room check (length(room) between 1 and 20);
do $$
declare d text; r text[]; i int;
begin
 d:=pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure);
 if (length(d)-length(replace(d,'''found'',r.found_via,','')))<>length('''found'',r.found_via,') then raise exception 'claim distinta de la esperada';end if;
 execute replace(d,'''found'',r.found_via,','''room'',r.room,''found'',r.found_via,');
 d:=pg_get_functiondef('public.bt_notify_driver(jsonb)'::regprocedure);
 if (length(d)-length(replace(d,'''Hotel o dirección: ''||r.pickup,','')))<>length('''Hotel o dirección: ''||r.pickup,') then raise exception 'driver distinta de la esperada';end if;
 execute replace(d,'''Hotel o dirección: ''||r.pickup,','''Hotel o dirección: ''||r.pickup,'||E'\n   ''Habitación: ''||coalesce(c.room,r.room),');
 d:=pg_get_functiondef('public.bt_notify_pickup(jsonb)'::regprocedure);
 if (length(d)-length(replace(d,'''exact'',c.meeting,','')))<>length('''exact'',c.meeting,') then raise exception 'pickup distinta de la esperada';end if;
 execute replace(d,'''exact'',c.meeting,','''exact'',c.meeting,''room'',coalesce(c.room,r.room),');
 d:=pg_get_functiondef('bt_notify.manage(jsonb)'::regprocedure);
 r:=array['''edit'',''spot'') then','''edit'',''spot'',''room'') then',
  'c.pickup_spot:=v;c.meeting:=null;','c.pickup_spot:=v;c.meeting:=null;'||E'\n  elsif op=''room'' then\n   if coalesce(length(v),0) not between 1 and 20 then raise exception ''invalid'';end if;c.room:=v;',
  'c.pickup_spot:=nullif(p->>''spot'','''');end if;','c.pickup_spot:=nullif(p->>''spot'','''');end if;if p ? ''room'' then c.room:=nullif(trim(p->>''room''),'''');end if;',
  'pickup_spot=c.pickup_spot,memo=c.memo','pickup_spot=c.pickup_spot,room=c.room,memo=c.memo'];
 for i in 1..4 loop
  if (length(d)-length(replace(d,r[2*i-1],'')))<>length(r[2*i-1]) then raise exception 'manage distinta de la esperada (%)',i;end if;
  d:=replace(d,r[2*i-1],r[2*i]);
 end loop;
 execute d;
end $$;
