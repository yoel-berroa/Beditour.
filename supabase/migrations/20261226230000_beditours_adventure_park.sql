-- Bávaro Adventure Park: ocho páginas y 23 paquetes del tarifario internacional (nov-2026 a oct-2027).
-- Cada reserva guarda el paquete como excursión («Adventure Park · …»). El calendario y los bloqueos son comunes: «Bávaro Adventure Park».
create table beditour_private.park_packages(
 code text primary key,name text not null unique,usd integer not null check(usd>0),
 solo integer not null default 0, -- suplemento por persona que va sola en su vehículo
 low smallint not null default 1,high smallint not null default 50, -- personas por reserva
 shifts smallint not null);       -- 3 = los tres turnos, 2 = primero y segundo, 1 = solo el primero, 4 = noche
alter table beditour_private.park_packages enable row level security;
revoke all on beditour_private.park_packages from public,anon,authenticated;
insert into beditour_private.park_packages(code,name,usd,solo,shifts) values
 ('b','Buggy VIP',99,30,3),('p','Polaris VIP',149,50,3),('z','Zip Line',99,0,3),('c','Paseo a caballo',99,0,3),('s','Sacred River y Jungle River',99,0,3),
 ('bz','Buggy VIP + Zip Line',139,30,3),('bc','Buggy VIP + Paseo a caballo',139,30,3),('bs','Buggy VIP + Sacred River y Jungle River',139,30,3),
 ('zc','Zip Line + Paseo a caballo',139,0,3),('zs','Zip Line + Sacred River y Jungle River',139,0,3),('cs','Paseo a caballo + Sacred River y Jungle River',139,0,3),
 ('pz','Polaris VIP + Zip Line',169,50,3),('pc','Polaris VIP + Paseo a caballo',169,50,3),('ps','Polaris VIP + Sacred River y Jungle River',169,50,3),
 ('bzcs','Full Access con buggy',169,30,2),('pzcs','Full Access con Polaris',199,50,2),
 ('zsm','Zip Line + Sacred River y Jungle River + Catamarán',179,0,1),('bm','Buggy VIP + Catamarán',149,30,1),('pm','Polaris VIP + Catamarán',179,50,1),
 ('pn','Polaris de noche',179,50,4),('sn','Sacred River de noche',179,0,4);
insert into beditour_private.park_packages(code,name,usd,low,high,shifts) values
 ('mr','Catamarán privado',89,15,70,1),('mp','Catamarán privado premium',129,15,70,1);
insert into beditour_private.cutoffs(tour,closing) values('Bávaro Adventure Park','23:59');

alter table public.beditour_reservations add column park_code text,add column park_shift smallint,add column park_solo smallint;
grant select(park_code,park_shift,park_solo) on public.beditour_reservations to authenticated;

create function beditour_private.park(t text) returns text language sql immutable set search_path='' as $$
 select case when t like 'Adventure Park · %' then 'Bávaro Adventure Park' else t end $$;
revoke all on function beditour_private.park(text) from public,anon,authenticated;
grant execute on function beditour_private.park(text) to service_role;

do $patch$
declare d text; n text; c text;
begin
 foreach c in array array['beditour_tours','beditour_group','beditour_pricing','beditour_live_receipt','beditour_private_lifecycle'] loop
  select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname=c;
  if c='beditour_group' then
   n:=replace(d,'WHEN (excursion = ANY (ARRAY[''Buggy''::text','WHEN ((park_code IS NOT NULL) OR excursion = ANY (ARRAY[''Buggy''::text');
  -- El catamarán privado se reserva como la lancha: anticipo del 40 % y saldo del 60 %.
  elsif c in ('beditour_live_receipt','beditour_private_lifecycle') then
   n:=replace(d,'WHEN (excursion = ANY (ARRAY[''Lancha privada''::text, ''Barco privado''::text]))','WHEN ((excursion = ANY (ARRAY[''Lancha privada''::text, ''Barco privado''::text])) OR (excursion ~~ ''Adventure Park · Catamarán privado%''::text))');
  else n:=replace(d,'CHECK (((excursion = ''Delfines en Punta Cana''::text) OR','CHECK (((park_code IS NOT NULL) OR (excursion = ''Delfines en Punta Cana''::text) OR');end if;
  if n=d then raise exception 'sin coincidencia: %',c;end if;
  execute 'alter table public.beditour_reservations drop constraint '||c;
  execute 'alter table public.beditour_reservations add constraint '||c||' '||n;
 end loop;
end $patch$;
alter table public.beditour_reservations drop constraint beditour_reservations_origin_check;
alter table public.beditour_reservations add constraint beditour_reservations_origin_check check(origin in ('Punta Cana','Bayahibe','Santo Domingo') or (origin='Miches' and park_code is not null));
alter table public.beditour_reservations add constraint beditour_park check((case when park_code is null then excursion not like 'Adventure Park · %' and park_shift is null and park_solo is null
 else excursion like 'Adventure Park · %' and park_shift between 1 and 4 and park_solo between 0 and group_size and group_size between 1 and 100 end) is true);

-- Precio, turno y zona se comprueban aquí: el cliente no decide ninguno de los tres importes.
create function beditour_private.park_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare k beditour_private.park_packages;
begin
 if tg_op='UPDATE' and (new.park_code,new.excursion,new.group_size,new.park_solo,new.park_shift,new.origin,new.extra_usd) is not distinct from (old.park_code,old.excursion,old.group_size,old.park_solo,old.park_shift,old.origin,old.extra_usd) then return new;end if;
 select * into k from beditour_private.park_packages where code=new.park_code;
 if not found or new.group_size not between k.low and k.high or new.excursion<>'Adventure Park · '||k.name
  or not (case when k.shifts=4 then new.park_shift=4 else new.park_shift between 1 and k.shifts end)
  or (new.origin<>'Punta Cana' and new.park_shift<>1) or new.origin not in ('Punta Cana','Bayahibe','Miches')
  -- Un vehículo lleva de 2 a 4 personas; quien queda solo paga el suplemento.
  or (case when k.solo=0 then new.park_solo<>0 else new.group_size-new.park_solo=1 end)
  or new.extra_usd is distinct from new.group_size*k.usd+new.park_solo*k.solo+((new.group_size+9)/10)*(case new.origin when 'Bayahibe' then 100 when 'Miches' then 180 else 0 end)
 then raise exception using errcode='P0001',message='BEDITOUR_INVALID_PARK';end if;
 return new;
end $$;
revoke all on function beditour_private.park_guard() from public,anon,authenticated;
create trigger beditour_park_guard before insert or update on public.beditour_reservations
 for each row when (new.park_code is not null) execute function beditour_private.park_guard();

do $patch$
declare x record; d text; n text; pages constant text:='''/jet-ski-punta-cana'',''/buggy-vip-punta-cana'',''/polaris-punta-cana'',''/zip-line-punta-cana'',''/paseo-a-caballo-punta-cana'',''/sacred-river-punta-cana'',''/polaris-de-noche-punta-cana'',''/sacred-river-de-noche-punta-cana'',''/catamaran-privado-punta-cana'')';
begin
 for x in select * from (values
  ('beditour_private.reason(text,date,timestamp without time zone,boolean)','cutoffs where tour=t;','cutoffs where tour=beditour_private.park(t);'),
  ('beditour_private.reason(text,date,timestamp without time zone,boolean)','blocks where tour=t and','blocks where tour=beditour_private.park(t) and'),
  -- Las dos experiencias de noche salen de martes a sábado.
  ('beditour_private.reason(text,date,timestamp without time zone,boolean)','(t=''Samaná'' and extract(isodow from d)=7)','(t=''Samaná'' and extract(isodow from d)=7) or (t in (''Adventure Park · Polaris de noche'',''Adventure Park · Sacred River de noche'') and extract(isodow from d) not in (2,3,4,5,6))'),
  ('public.beditour_window(text,date,uuid)','cutoffs where tour=p_tour;','cutoffs where tour=beditour_private.park(p_tour);'),
  ('public.beditour_window(text,date,uuid)','token=p_token and tour=p_tour','token=p_token and tour=beditour_private.park(p_tour)'),
  ('public.beditour_window(text,date,uuid)','blocks where tour=p_tour','blocks where tour=beditour_private.park(p_tour)'),
  ('beditour_private.booking_guard()','token=new.late_token and tour=new.excursion','token=new.late_token and tour=beditour_private.park(new.excursion)'),
  ('beditour_private.booking_guard()','cutoffs where tour=new.excursion for share','cutoffs where tour=beditour_private.park(new.excursion) for share'),
  -- Catamarán privado: reserva directa cualquier día abierto; se confirma al pagar el anticipo.
  ('beditour_private.booking_guard()','declare boat boolean:=new.excursion in (''Lancha privada'',''Barco privado'');','declare boat boolean:=new.excursion in (''Lancha privada'',''Barco privado'') or new.excursion like ''Adventure Park · Catamarán privado%'';'),
  ('beditour_private.booking_guard()','new.instant:=new.excursion=''Lancha privada'' and','new.instant:=new.excursion like ''Adventure Park · Catamarán privado%'' or new.excursion=''Lancha privada'' and'),
  ('public.beditour_payable(uuid)','(not instant or vessel is not null','(not instant or vessel is not null or excursion like ''Adventure Park · Catamarán privado%'''),
  ('public.bt_notify_private(jsonb)','reference=p->>''ref'' and excursion in (''Lancha privada'',''Barco privado'')','reference=p->>''ref'' and (excursion in (''Lancha privada'',''Barco privado'') or park_code in (''mr'',''mp''))'),
  ('bt_notify.review_due()','''Jet ski en Cañitas'') or r.reservation_status','''Jet ski en Cañitas'') and r.availability is null or r.reservation_status'),
  ('public.bt_notify_claim(text)','''shift'',buggy_shift,','''shift'',buggy_shift,''park'',case when park_code is not null then jsonb_build_object(''shift'',park_shift,''solo'',park_solo) end,'),
  ('public.bt_notify_driver(jsonb)','when r.jetski_shift is not null then concat_ws(','when r.park_solo>0 then r.park_solo||'' persona(s) sola(s) en su vehículo'''||E'\n  '||'when r.jetski_shift is not null then concat_ws('),
  ('public.bt_notify_driver(jsonb)','r.excursion||case when r.jetski_shift is not null','r.excursion||case when r.park_code is not null then case r.park_shift when 4 then '' · noche'' else '' · turno ''||r.park_shift end when r.jetski_shift is not null'),
  ('bt_growth.form_step(jsonb)','''/jet-ski-punta-cana'')',pages),
  ('bt_growth.hit(jsonb)','''/jet-ski-punta-cana'')',pages),
  ('bt_growth.signal(jsonb)','''/jet-ski-punta-cana'')',pages),
  -- La página cuenta la reserva si su actividad forma parte del paquete.
  ('bt_growth.signal(jsonb)','and r.excursion=case p','and case when r.park_code is not null then case p when ''/buggy-vip-punta-cana'' then r.park_code ~ ''^b'' when ''/polaris-punta-cana'' then r.park_code ~ ''^p'' and r.park_code<>''pn'' when ''/zip-line-punta-cana'' then r.park_code ~ ''z'' when ''/paseo-a-caballo-punta-cana'' then r.park_code ~ ''c'' when ''/sacred-river-punta-cana'' then r.park_code ~ ''s'' and r.park_code<>''sn'' when ''/polaris-de-noche-punta-cana'' then r.park_code=''pn'' when ''/sacred-river-de-noche-punta-cana'' then r.park_code=''sn'' when ''/catamaran-privado-punta-cana'' then r.park_code in (''mr'',''mp'') else false end else r.excursion=case p'),
  ('bt_growth.signal(jsonb)','when ''/jet-ski-punta-cana'' then ''Jet ski en Cañitas'' end;','when ''/jet-ski-punta-cana'' then ''Jet ski en Cañitas'' end end;')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
 -- Revisión diaria de las 6:00: cuatro paquetes del parque y sus ocho páginas.
 d:=pg_get_functiondef('bt_notify.booking_launch(date)'::regprocedure);
 n:=replace(d,'  (''Lancha privada'',''Lancha privada''','  (''Adventure Park · combo'',''Adventure Park · Zip Line'',p||''{"tour":"adventure-park","payment_method":"card","park_code":"bz","park_shift":3,"park_solo":0,"group_size":2}''),
  (''Adventure Park · desde Bayahibe'',''Adventure Park · Zip Line'',p||''{"tour":"adventure-park","payment_method":"card","origin":"Bayahibe","park_code":"zsm","park_shift":1,"park_solo":0,"group_size":2}''),
  (''Adventure Park · noche'',''Adventure Park · Polaris de noche'',p||''{"tour":"adventure-park","payment_method":"cash","park_code":"pn","park_shift":4,"park_solo":1,"group_size":1}''),
  (''Adventure Park · catamarán'',''Adventure Park · Catamarán privado'',p||''{"tour":"adventure-park","payment_method":"card","park_code":"mr","park_shift":1,"park_solo":0,"group_size":15}''),
  (''Lancha privada'',''Lancha privada''');
 if n=d then raise exception 'revisión';end if;d:=n;
 n:=replace(d,'''jet-ski-punta-cana'',''lancha-privada''','''jet-ski-punta-cana'',''buggy-vip-punta-cana'',''polaris-punta-cana'',''zip-line-punta-cana'',''paseo-a-caballo-punta-cana'',''sacred-river-punta-cana'',''polaris-de-noche-punta-cana'',''sacred-river-de-noche-punta-cana'',''catamaran-privado-punta-cana'',''lancha-privada''');
 if n=d then raise exception 'revisión páginas';end if;execute n;
end $patch$;
