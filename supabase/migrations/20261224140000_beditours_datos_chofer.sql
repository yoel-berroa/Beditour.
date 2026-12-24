-- Lugar exacto dentro del hotel (lobby o entrada principal), elegido por el propietario, y datos de la reserva para el chofer.
alter table bt_notify.contact add column pickup_spot text constraint contact_pickup_spot check (pickup_spot in ('lobby','entrance'));
do $$
declare d text;
begin
 d:=pg_get_functiondef('bt_notify.manage(jsonb)'::regprocedure);
 if position('pickup_spot' in d)>0 or position('elsif op in (''contact'',''time'',''meeting'',''edit'') then' in d)=0 or position('c.meeting:=v;' in d)=0
  or position('if op in (''time'',''meeting'') then raise exception ''USE_DOLPHIN_SLOTS''' in d)=0 or position('select a.pickup_time,a.meeting into c.pickup_time,c.meeting from' in d)=0
  or position('pickup_time=c.pickup_time,meeting=c.meeting,memo=c.memo' in d)=0 or position('v:=nullif(p->>''time'','''');' in d)=0 then raise exception 'manage distinta de la esperada';end if;
 d:=replace(d,'elsif op in (''contact'',''time'',''meeting'',''edit'') then','elsif op in (''contact'',''time'',''meeting'',''edit'',''spot'') then');
 d:=replace(d,'v:=nullif(p->>''time'','''');','v:=nullif(p->>''time'','''');if p ? ''spot'' then c.pickup_spot:=nullif(p->>''spot'','''');end if;');
 d:=replace(d,'c.meeting:=v;','c.meeting:=v;'||E'\n'||'  elsif op=''spot'' then'||E'\n'||'   if v is null or v not in (''lobby'',''entrance'') then raise exception ''invalid'';end if;c.pickup_spot:=v;');
 d:=replace(d,'if op in (''time'',''meeting'') then raise exception ''USE_DOLPHIN_SLOTS''','if op in (''time'',''meeting'',''spot'') then raise exception ''USE_DOLPHIN_SLOTS''');
 d:=replace(d,'select a.pickup_time,a.meeting into c.pickup_time,c.meeting from','select a.pickup_time,a.meeting,a.pickup_spot into c.pickup_time,c.meeting,c.pickup_spot from');
 d:=replace(d,'pickup_time=c.pickup_time,meeting=c.meeting,memo=c.memo','pickup_time=c.pickup_time,meeting=c.meeting,pickup_spot=c.pickup_spot,memo=c.memo');
 execute d;
 d:=pg_get_functiondef('public.bt_notify_pickup(jsonb)'::regprocedure);
 if position('''place'',coalesce(c.meeting,r.pickup),' in d)=0 or position('''spot''' in d)>0 then raise exception 'pickup distinta de la esperada';end if;
 execute replace(d,'''place'',coalesce(c.meeting,r.pickup),','''place'',coalesce(c.meeting,r.pickup),''spot'',c.pickup_spot,''dolphin'',r.dolphin is not null,');
end $$;

-- Un solo texto para el bot y el panel. Sin precios, correo ni observaciones internas: solo lo que necesita el chofer.
create function public.bt_notify_driver(p jsonb) returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare r public.beditour_reservations; c bt_notify.contact; n text; people int; held boolean; warn text[]:='{}';
begin
 if current_setting('role',true) is distinct from 'service_role' and not coalesce(beditour_private.is_admin(),false) then raise insufficient_privilege;end if;
 select * into r from public.beditour_reservations where reference=p->>'ref';
 if not found then return null;end if;
 select * into c from bt_notify.contact where booking=r.id;
 people:=coalesce(r.group_size,r.passenger_count);
 n:=nullif(trim(regexp_replace(regexp_replace(coalesce(r.notes,''),'^Idioma: *[a-z]{2}\s*',''),'\s*\n\s*',' · ','g')),'');
 held:=exists(select 1 from bt_notify.payer_checks x where x.booking=r.id and x.told in ('hold','remind') and x.decision is null and not x.paid);
 if r.reservation_status='cancelled' or r.availability='rejected' then warn:=warn||'Esta reserva está cancelada.'::text;
 elsif held then warn:=warn||'El pago está retenido hasta que verifiquen la tarjeta.'::text;
 elsif r.availability is not null and r.availability<>'secured' then warn:=warn||'La privada todavía no tiene el anticipo pagado.'::text;
 elsif r.dolphin is not null and r.dolphin->>'state'<>'confirmed' then warn:=warn||'El turno de delfines todavía no está confirmado.'::text;
 elsif r.payment_method='online' and r.payment_status<>'paid' and r.availability is null then warn:=warn||'El pago en línea sigue pendiente.'::text;end if;
 if c.pickup_time is not null and c.pickup_spot is null and r.dolphin is null then warn:=warn||'Falta indicar si es en el lobby o en la entrada principal.'::text;end if;
 return jsonb_build_object('reference',r.reference,'ready',c.pickup_time is not null,'dolphin',r.dolphin is not null,'spot',c.pickup_spot,'warn',to_jsonb(warn),
  'due',case when r.payment_method in ('cash','pickup') and r.payment_status<>'paid' and r.reservation_status<>'cancelled' then r.total_usd end,
  'text',concat_ws(E'\n','RECOGIDA · BEDITOURS','',
   'Fecha: '||(array['domingo','lunes','martes','miércoles','jueves','viernes','sábado'])[extract(dow from r.excursion_date)::int+1]||' '||to_char(r.excursion_date,'DD/MM/YYYY'),
   'Hora de recogida: '||coalesce(to_char(c.pickup_time,'FMHH12:MI AM'),'por confirmar'),
   'Hotel o dirección: '||r.pickup,
   'Lugar de recogida: '||nullif(concat_ws(' · ',case c.pickup_spot when 'lobby' then 'Lobby del hotel' when 'entrance' then 'Entrada principal del hotel' end,
     nullif(coalesce(c.meeting,r.dolphin->'route'->>'meeting'),r.pickup)),''),
   'Zona: '||nullif(trim(r.hotel_zone),''),'',
   'Cliente: '||r.customer_name,
   case when r.whatsapp_opt_in_at is null then 'Teléfono: '||r.whatsapp||' (no usa WhatsApp)' else 'WhatsApp: '||r.whatsapp end,
   'Idioma: '||case r.notice_lang when 'en' then 'inglés' when 'fr' then 'francés' when 'pt' then 'portugués' when 'it' then 'italiano' when 'de' then 'alemán' else 'español' end,
   'Personas: '||people||case when r.group_size is null and r.children+r.infants>0 then ' ('||concat_ws(', ',r.adults||' de 9 años o más',case when r.children>0 then r.children||' de 4 a 8 años' end,case when r.infants>0 then r.infants||' de 0 a 3 años' end)||')' else '' end,'',
   'Excursión: '||r.excursion||case when r.buggy_shift is not null then ' · turno '||r.buggy_shift else '' end,
   'Observaciones: '||left(n,300),
   'Reserva: '||r.reference));
end $f$;
revoke all on function public.bt_notify_driver(jsonb) from public,anon;
grant execute on function public.bt_notify_driver(jsonb) to authenticated,service_role;
