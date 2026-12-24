-- El chofer ve todos los detalles de la excursión y del pago: total, método, pagado, pendiente y si debe cobrar.
-- driver_base: texto confirmado por el propietario; driver_text: último texto generado; driver_sent: el que ya marcó como enviado al chofer.
alter table bt_notify.contact add column driver_base text,add column driver_text text,add column driver_sent text,add column driver_sent_at timestamptz;
create or replace function public.bt_notify_driver(p jsonb) returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare r public.beditour_reservations; c bt_notify.contact; s public.beditour_balances; n text; people int; held boolean; warn text[]:='{}';
 off boolean; cash boolean; got int; how text; pay text; units text; usd constant text:='FM999,999,990'; body text; diff text; prior text;
begin
 if current_setting('role',true) is distinct from 'service_role' and not coalesce(beditour_private.is_admin(),false) then raise insufficient_privilege;end if;
 select * into r from public.beditour_reservations where reference=p->>'ref';
 if not found then return null;end if;
 select * into c from bt_notify.contact where booking=r.id;
 select * into s from public.beditour_balances where booking=r.id;
 people:=coalesce(r.group_size,r.passenger_count);
 off:=r.reservation_status='cancelled' or coalesce(r.availability='rejected',false);
 cash:=r.payment_method in ('cash','pickup');
 got:=case when r.payment_status='paid' then r.total_usd else coalesce(r.paypal_received_usd,0) end;
 how:=case when cash then 'efectivo' when r.payment_method='card' or coalesce(r.paypal_checkout_method,r.dolphin->>'method')='card' then 'tarjeta' else 'PayPal' end;
 n:=nullif(trim(regexp_replace(regexp_replace(coalesce(r.notes,''),'^Idioma: *[a-z]{2}\s*',''),'\s*\n\s*',' · ','g')),'');
 held:=exists(select 1 from bt_notify.payer_checks x where x.booking=r.id and x.told in ('hold','remind') and x.decision is null and not x.paid);
 if off then warn:=warn||'Esta reserva está cancelada.'::text;
 elsif held then warn:=warn||'El pago está retenido hasta que verifiquen la tarjeta.'::text;
 elsif r.availability is not null and r.availability<>'secured' then warn:=warn||'La privada todavía no tiene el anticipo pagado.'::text;
 elsif r.dolphin is not null and r.dolphin->>'state'<>'confirmed' then warn:=warn||'El turno de delfines todavía no está confirmado.'::text;
 elsif r.payment_method='online' and r.payment_status<>'paid' and r.availability is null then warn:=warn||'El pago en línea sigue pendiente.'::text;end if;
 if c.pickup_time is not null and c.pickup_spot is null and c.meeting is null and r.dolphin is null then warn:=warn||'Falta indicar el lugar: lobby, entrada principal o un punto exacto.'::text;end if;
 units:=case when r.dolphin is not null then (select string_agg(q.value||' '||(array['Funtastic','Explorer','Excellen','acompañante','menor de 1 m'])[q.ordinality],', ' order by q.ordinality) from jsonb_array_elements_text(r.dolphin->'qty') with ordinality q where q.value::int>0)
  when r.buggy_shift is not null then concat_ws(', ',case when r.buggy_atv>0 then r.buggy_atv||' ATV' end,case when r.buggy_double>0 then r.buggy_double||' clásico de tubos' end,case when r.buggy_kayo>0 then r.buggy_kayo||' Kayo' end,
   case when r.buggy_family>0 then r.buggy_family||' familiar de tubos' end,case when r.buggy_kayo_family>0 then r.buggy_kayo_family||' Kayo familiar' end) end;
 pay:=case when off then 'RESERVA CANCELADA. No recoger ni cobrar.' else concat_ws(E'\n','PAGO',
   'Total: US$'||to_char(r.total_usd,usd),
   'Método de pago: '||how||case when r.availability is not null then ' (anticipo del 40 %)' else '' end,
   'Pagado: US$'||to_char(got,usd),
   'Pendiente: US$'||to_char(r.total_usd-got,usd)||case when r.availability is not null and got<r.total_usd and s.method is not null then ' ('||case s.method when 'cash' then 'en efectivo' when 'card' then 'con tarjeta' else 'por PayPal' end||')' else '' end,
   case when got>=r.total_usd then '✅ YA ESTÁ PAGADO. No cobrar nada.'
    when r.availability is not null then 'No cobrar en la recogida: el saldo se paga antes de embarcar.'
    when cash then '💵 COBRAR EN EFECTIVO: US$'||to_char(r.total_usd-got,usd)
    else '⚠️ Pago en línea pendiente. No cobrar sin confirmar con Beditours.' end) end;
 body:=concat_ws(E'\n','RECOGIDA · BEDITOURS','',
   'Fecha: '||(array['domingo','lunes','martes','miércoles','jueves','viernes','sábado'])[extract(dow from r.excursion_date)::int+1]||' '||to_char(r.excursion_date,'DD/MM/YYYY'),
   'Hora de recogida: '||coalesce(to_char(c.pickup_time,'FMHH12:MI AM'),'por confirmar'),
   'Hotel o dirección: '||r.pickup,
   'Habitación: '||coalesce(c.room,r.room),
   'Lugar de recogida: '||nullif(concat_ws(' · ',case c.pickup_spot when 'lobby' then 'Lobby del hotel' when 'entrance' then 'Entrada principal del hotel' end,
     nullif(coalesce(c.meeting,r.dolphin->'route'->>'meeting'),r.pickup)),''),
   'Zona: '||nullif(trim(r.hotel_zone),''),'',
   'CLIENTE',
   'Nombre: '||r.customer_name,
   case when r.whatsapp_opt_in_at is null then 'Teléfono: '||r.whatsapp||' (no usa WhatsApp)' else 'WhatsApp: '||r.whatsapp end,
   'Idioma: '||case r.notice_lang when 'en' then 'inglés' when 'fr' then 'francés' when 'pt' then 'portugués' when 'it' then 'italiano' when 'de' then 'alemán' else 'español' end,
   'Personas: '||people||case when r.group_size is null and r.children+r.infants>0 then ' ('||concat_ws(', ',r.adults||' de 9 años o más',case when r.children>0 then r.children||' de 4 a 8 años' end,case when r.infants>0 then r.infants||' de 0 a 3 años' end)||')' else '' end,'',
   'EXCURSIÓN',
   r.excursion||case when r.buggy_shift is not null then ' · turno '||r.buggy_shift when r.dolphin is not null then case coalesce(r.dolphin->>'final',r.dolphin->>'requested') when 'B' then ' · turno único' else ' · turno '||coalesce(r.dolphin->>'final',r.dolphin->>'requested') end else '' end,
   case when r.dolphin is not null then 'Programas: ' else 'Vehículos: ' end||nullif(units,''),
   'Embarcación: '||r.vessel,
   'Observaciones: '||left(n,300),
   'Reserva: '||r.reference,'',
   pay);
 -- Lo que el chofer tiene (o, si no se marcó, lo último que se confirmó).
 prior:=coalesce(c.driver_sent,c.driver_base);
 if prior is not null and prior<>body then
  select string_agg(l,', ' order by o) into diff from (select split_part(x,':',1) l,min(i) o from (
    select x,i from unnest(string_to_array(body,E'\n')) with ordinality a(x,i) where x<>all(string_to_array(prior,E'\n'))
    union all select x,i from unnest(string_to_array(prior,E'\n')) with ordinality a(x,i) where x<>all(string_to_array(body,E'\n'))) z where x ~ '^[[:alpha:]][^:]*: ' group by 1) q;
 end if;
 return jsonb_build_object('reference',r.reference,'ready',c.pickup_time is not null,'dolphin',r.dolphin is not null,'spot',c.pickup_spot,'exact',c.meeting,'warn',to_jsonb(warn),
  -- Resumen para que el propietario confirme que no falta nada antes de generar el texto.
  'check',jsonb_build_object('at',c.pickup_time,'customer',r.customer_name,'phone',r.whatsapp,'tour',r.excursion,'date',r.excursion_date,'people',people,'hotel',r.pickup,'time',to_char(c.pickup_time,'FMHH12:MI AM'),
   'place',nullif(concat_ws(' · ',case c.pickup_spot when 'lobby' then 'Lobby del hotel' when 'entrance' then 'Entrada principal del hotel' end,coalesce(c.meeting,r.dolphin->'route'->>'meeting')),''),
   'room',coalesce(c.room,r.room),'total',r.total_usd,'paid',got,'method',how),
  'due',case when cash and got<r.total_usd and not off then r.total_usd-got end,
  'text',case when prior is not null and prior<>body then '🔄 CAMBIO EN LA RECOGIDA. Este texto reemplaza el anterior.'||coalesce(E'\nCambió: '||diff,'')||E'\n\n' else '' end||body,
  'made',c.driver_text is not null,'fresh',c.driver_text is distinct from body,'changed',coalesce(prior<>body,false),'hash',left(md5(body),8),
  'status',case when c.driver_sent is null then 'no' when c.driver_sent=body or (cash and got>=r.total_usd and coalesce(diff,'') ~ '^((Pagado|Pendiente)(, )?)*$') then 'yes' else 'changed' end,'sent_at',c.driver_sent_at,'cancelled',off,'body',body);
end $f$;
revoke all on function public.bt_notify_driver(jsonb) from public,anon;
grant execute on function public.bt_notify_driver(jsonb) to authenticated,service_role;
-- Guardar el texto generado y si ya se envió. El código evita marcar como enviado un texto que ya cambió.
do $$
declare d text:=pg_get_functiondef('bt_notify.manage(jsonb)'::regprocedure); a text:=' elsif op in (''contact'',''time'',''meeting'',''edit'',''spot'',''room'') then';
begin
 if (length(d)-length(replace(d,a,'')))<>length(a) then raise exception 'manage distinta de la esperada';end if;
 execute replace(d,a,' elsif op=''driver'' then
  v:=public.bt_notify_driver(jsonb_build_object(''ref'',p->>''ref''))->>''body'';
  update bt_notify.contact set driver_text=v,driver_base=case when p->>''auto''=''yes'' then driver_base else v end where booking=b and pickup_time is not null;return to_jsonb(found);
 elsif op=''driver_sent'' then
  update bt_notify.contact set driver_sent=driver_text,driver_sent_at=now() where booking=b and left(md5(driver_text),8)=v;return to_jsonb(found);
 elsif op=''driver_unsent'' then
  update bt_notify.contact set driver_sent=null,driver_sent_at=null where booking=b and driver_sent=driver_text;return to_jsonb(true);
'||a);
end $$;
-- Próximas excursiones confirmadas y si el chofer ya tiene sus datos.
create function public.bt_notify_driver_list() returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare today date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if current_setting('role',true) is distinct from 'service_role' and not coalesce(beditour_private.is_admin(),false) then raise insufficient_privilege;end if;
 return jsonb_build_object('rows',(select coalesce(jsonb_agg(jsonb_build_object('ref',z.reference,'status',z.x->>'status','sent_at',z.x->>'sent_at','check',z.x->'check') order by z.excursion_date,z.x->'check'->>'at' nulls last,z.reference),'[]') from
   (select o.reference,o.excursion_date,public.bt_notify_driver(jsonb_build_object('ref',o.reference)) x from bt_notify.orders o where o.excursion_date>=today and o.stage='confirmed' order by o.excursion_date,o.reference limit 30) z),
  'total',(select count(*) from bt_notify.orders where excursion_date>=today and stage='confirmed'),
  'waiting',(select count(*) from bt_notify.orders where excursion_date>=today and stage='pending'));
end $f$;
revoke all on function public.bt_notify_driver_list() from public,anon;
grant execute on function public.bt_notify_driver_list() to authenticated,service_role;
