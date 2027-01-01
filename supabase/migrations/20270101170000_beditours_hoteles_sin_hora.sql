-- Hoteles sin hora en la hoja (parque y delfines): el cliente elige turno sin hora y el propietario se la da después (1/1/2027).
-- Delfines: «pending» = no mostrar las horas de la ruta (son la más temprana de su zona y solo sirven para cerrar a tiempo);
-- «free» = hotel o dirección fuera de la lista, que además no se puede pagar hasta que el propietario confirme.
create function beditour_private.dolphin_route(p_hotel text,p_origin text) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce((select r.route from beditour_private.dolphin_routes r where r.hotel=p_hotel),
  case when length(trim(p_hotel))<3 then null when p_origin='Bayahibe'
   then '{"zone":"Bayahibe","meeting":null,"slots":{"B":["08:45"]},"days":[1,4],"supplement":15,"pending":true,"free":true}'::jsonb
   else '{"zone":"Punta Cana","meeting":null,"slots":{"1":["07:15"],"3":["09:00"],"5":["11:45"]},"pending":true,"free":true}'::jsonb end) $$;
revoke all on function beditour_private.dolphin_route(text,text) from public,anon,authenticated;

do $do$
declare d text;
 procedure_ text[][]:=array[
 ['beditour_private.dolphin_guard()','select r.route into strict route from beditour_private.dolphin_routes r where hotel=new.pickup;','route:=beditour_private.dolphin_route(new.pickup,new.origin);'],
 ['beditour_private.dolphin_guard()','if jsonb_typeof(q) is distinct','if route is null or jsonb_typeof(q) is distinct'],
 ['beditour_private.closes_at(text,date,integer,text,text,jsonb,boolean)','(select x.route from beditour_private.dolphin_routes x where x.hotel=p_hotel)','beditour_private.dolphin_route(p_hotel,p_origin)'],
 ['bt_notify.dolphin_event()','values(new.id,(new.dolphin#>>array[''route'',''slots'',s,''0''])::time,','values(new.id,case when new.dolphin#>>''{route,pending}'' is null then (new.dolphin#>>array[''route'',''slots'',s,''0''])::time end,'],
 ['bt_notify.dolphin_event()','set pickup_time=excluded.pickup_time,meeting=excluded.meeting,','set pickup_time=coalesce(excluded.pickup_time,bt_notify.contact.pickup_time),meeting=coalesce(excluded.meeting,bt_notify.contact.meeting),'],
 ['bt_notify.manage(jsonb)','where r.id=b and r.dolphin is not null)','where r.id=b and r.dolphin is not null and r.dolphin#>>''{route,pending}'' is null)'],
 ['public.bt_notify_pickup(jsonb)','''dolphin'',r.dolphin is not null,','''dolphin'',r.dolphin is not null and r.dolphin#>>''{route,pending}'' is null,'],
 ['public.beditour_payable(uuid)','((dolphin->>''state''=''requested'' and reservation_status=''pending'')','((dolphin->>''state''=''requested'' and reservation_status=''pending'' and dolphin#>>''{route,free}'' is null)'],
 ['beditour_private.dolphin_action(jsonb)','''details'',d-''cost'',''link''','''details'',d-''cost'',''time'',case when d#>>''{route,pending}'' is not null then (select to_char(c.pickup_time,''HH24:MI'') from bt_notify.contact c where c.booking=r.id) end,''link''']];
 i int;
begin
 for i in 1..array_length(procedure_,1) loop
  d:=pg_get_functiondef(procedure_[i][1]::regprocedure);
  if (length(d)-length(replace(d,procedure_[i][2],'')))/length(procedure_[i][2])<>1 then raise exception 'No coincide: % %',procedure_[i][1],procedure_[i][2];end if;
  execute replace(d,procedure_[i][2],procedure_[i][3]);
 end loop;
end $do$;

-- Hotel o dirección que un cliente escribió y no está en ninguna lista: un aviso por nombre, solo de reservas de verdad.
create table bt_notify.hoteles_conocidos(clave text primary key);
create table bt_notify.hoteles_nuevos(clave text primary key,nombre text not null,excursion text not null,veces int not null default 1,creado timestamptz not null default now(),revisado timestamptz);
alter table bt_notify.hoteles_conocidos enable row level security;
alter table bt_notify.hoteles_nuevos enable row level security;
revoke all on bt_notify.hoteles_conocidos,bt_notify.hoteles_nuevos from public,anon,authenticated,service_role;
create function bt_notify.hotel_clave(t text) returns text language sql immutable set search_path='' as $$
 select trim(regexp_replace(regexp_replace(lower(regexp_replace(normalize(t,NFD),'[\u0300-\u036f]','','g')),'\mhotel\M','','g'),'[^a-z0-9]+',' ','g')) $$;
alter table bt_notify.rate_notices drop constraint if exists rate_notices_kind_check;
alter table bt_notify.rate_notices add constraint rate_notices_kind_check check(kind in('tasa','reservas','guias','seguridad') or kind~'^redes:[0-9a-f]{12}$' or kind~'^hotel:[0-9a-f]{12}$');
create function bt_notify.hotel_nuevo() returns trigger language plpgsql security definer set search_path='' as $$
declare h text:=trim(case when new.pickup like 'Muelle%' then substring(new.notes from 'Hotel indicado por el cliente: ([^\n·]+)') else new.pickup end); k text; n int;
begin
 if h is null or new.customer_name in('Prueba Controlada','Prueba Interna') or new.transport='own' or h like 'Dolphin Explorer (%' then return null;end if;
 k:=bt_notify.hotel_clave(h);
 if length(k)<3 or exists(select from bt_notify.hoteles_conocidos c where c.clave=k or (length(c.clave)>=9 and position(' ' in c.clave)>0 and ' '||k||' ' like '% '||c.clave||' %')) then return null;end if;
 insert into bt_notify.hoteles_nuevos as x(clave,nombre,excursion) values(k,left(h,200),new.excursion) on conflict(clave) do update set veces=x.veces+1 returning veces into n;
 if n=1 then perform bt_notify.owner_notice('hotel:'||left(md5(k),12),'🏨 Hotel que no está en la lista'||E'\n\n'||left(h,200)||E'\n'||new.excursion||' · '||new.reference||E'\n\nLa reserva entró bien. Queda apuntado para añadirlo a la lista en la próxima revisión.');end if;
 return null;
exception when others then return null;
end $$;
revoke all on function bt_notify.hotel_nuevo(),bt_notify.hotel_clave(text) from public,anon,authenticated;
create trigger bt_hotel_nuevo after insert on public.beditour_reservations for each row execute function bt_notify.hotel_nuevo();
