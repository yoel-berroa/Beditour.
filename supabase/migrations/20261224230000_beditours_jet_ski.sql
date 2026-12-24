-- Jet ski en Cañitas: solicitud sin pago, cupo de 5 unidades por día y turno, y aceptación del propietario.
-- Estados: pending = por confirmar disponibilidad; confirmed = aceptada (ya se puede pagar); cancelled = sin disponibilidad.
alter table public.beditour_reservations
 add column jetski_shift smallint, add column jetski_single smallint, add column jetski_double smallint;
insert into beditour_private.cutoffs(tour,closing) values('Jet ski en Cañitas','23:59');

do $patch$
declare d text; n text; o oid;
begin
 -- Restricciones: se añade la excursión sin tocar las reglas de las demás.
 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_tours';
 n:=replace(d,'''Barco privado''::text','''Barco privado''::text, ''Jet ski en Cañitas''::text');if n=d then raise exception 'tours';end if;
 alter table public.beditour_reservations drop constraint beditour_tours;execute 'alter table public.beditour_reservations add constraint beditour_tours '||n;
 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_group';
 n:=replace(d,'''Barco privado''::text','''Barco privado''::text, ''Jet ski en Cañitas''::text');if n=d then raise exception 'group';end if;
 alter table public.beditour_reservations drop constraint beditour_group;execute 'alter table public.beditour_reservations add constraint beditour_group '||n;
 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_pricing';
 n:=regexp_replace(d,'\mELSE false\s+END IS TRUE','WHEN (excursion = ''Jet ski en Cañitas''::text) THEN ((origin = ''Punta Cana''::text) AND (extra_usd = ((jetski_single * 190) + (jetski_double * 220)))) ELSE false END IS TRUE');if n=d then raise exception 'pricing';end if;
 alter table public.beditour_reservations drop constraint beditour_pricing;execute 'alter table public.beditour_reservations add constraint beditour_pricing '||n;
end $patch$;

alter table public.beditour_reservations add constraint beditour_jetski check ((case when excursion='Jet ski en Cañitas' then
  jetski_shift in (1,2) and jetski_single>=0 and jetski_double>=0 and jetski_single+jetski_double between 1 and 5
  and group_size=jetski_single+2*jetski_double and policy_accepted_at is not null
  and (reservation_status<>'pending' or (paypal_link is null and payment_status='pending'))
 else jetski_shift is null and jetski_single is null and jetski_double is null end) is true);

create function beditour_private.jetski_free(d date,s smallint,skip uuid default null) returns integer language sql stable set search_path='' as $$
 select 5-coalesce(sum(jetski_single+jetski_double),0)::int from public.beditour_reservations
 where excursion='Jet ski en Cañitas' and excursion_date=d and jetski_shift=s and reservation_status in ('confirmed','completed') and id is distinct from skip
$$;
revoke all on function beditour_private.jetski_free(date,smallint,uuid) from public,anon,authenticated;

create function beditour_private.jetski_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare accepting boolean:=false;
begin
 if tg_op='INSERT' then
  new.reservation_status:='pending';new.paypal_link:=null;
 else
  if new.reservation_status='pending' and old.reservation_status<>'pending' or new.reservation_status='completed' and old.reservation_status not in ('confirmed','completed')
   or new.payment_status='paid' and new.reservation_status not in ('confirmed','completed') and old.payment_status<>'paid' then raise exception 'BEDITOUR_INVALID_TRANSITION';end if;
  accepting:=new.reservation_status='confirmed' and old.reservation_status not in ('confirmed','completed');
 end if;
 -- El cupo lo ocupan las reservas aceptadas. El candado evita aceptar dos a la vez por encima del límite.
 if tg_op='INSERT' or accepting or (new.reservation_status in ('confirmed','completed') and
   (new.excursion_date,new.jetski_shift,new.jetski_single,new.jetski_double) is distinct from (old.excursion_date,old.jetski_shift,old.jetski_single,old.jetski_double)) then
  perform pg_catalog.pg_advisory_xact_lock(20261224,(new.excursion_date-date '2000-01-01')*2+new.jetski_shift);
  if new.jetski_single+new.jetski_double>beditour_private.jetski_free(new.excursion_date,new.jetski_shift,new.id) then
   raise exception using errcode='P0001',message='BEDITOUR_NO_AVAILABILITY';end if;
 end if;
 if accepting then
  if new.payment_method='online' and new.paypal_link is null then new.paypal_link:=gen_random_uuid();end if;
  -- Si se acepta después del cierre, el cliente todavía puede pagar en línea.
  if beditour_private.reason(new.excursion,new.excursion_date,clock_timestamp() at time zone 'America/Santo_Domingo')='cutoff' then new.late:=true;end if;
 end if;
 return new;
end $$;
revoke all on function beditour_private.jetski_guard() from public,anon,authenticated;
create trigger beditour_jetski_guard before insert or update on public.beditour_reservations
 for each row when (new.excursion='Jet ski en Cañitas') execute function beditour_private.jetski_guard();

create function bt_notify.jetski_payload(r public.beditour_reservations,k text) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('kind',k,'reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'shift',r.jetski_shift,'single',r.jetski_single,'double',r.jetski_double,
  'people',r.group_size,'pickup',r.pickup,'phone',r.whatsapp,'email',r.email,'lang',r.notice_lang,'consent',r.whatsapp_opt_in_at is not null,'total',r.total_usd,'method',r.payment_method,'link',r.paypal_link)
$$;
create function bt_notify.jetski_event() returns trigger language plpgsql security definer set search_path='' as $$
declare yes boolean:=new.reservation_status='confirmed';
begin
 -- La aceptación y el «sin disponibilidad» se avisan una vez por correo. Una cancelación posterior no usa este texto.
 insert into bt_notify.jobs(booking,channel,revision,payload)
  values(new.id,'client',case when yes then 501 else 500 end,bt_notify.jetski_payload(new,case when yes then 'jet_ok' else 'jet_no' end)) on conflict do nothing;
 begin perform bt_notify.wake('drain');exception when others then null;end;
 return new;
exception when others then raise warning 'jetski: %',sqlerrm;return new;
end $$;
revoke all on function bt_notify.jetski_payload(public.beditour_reservations,text),bt_notify.jetski_event() from public,anon,authenticated;
create trigger bt_jetski_event after update of reservation_status on public.beditour_reservations
 for each row when (new.excursion='Jet ski en Cañitas' and old.reservation_status='pending' and new.reservation_status in ('confirmed','cancelled')) execute function bt_notify.jetski_event();

create function public.bt_notify_jetski(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.beditour_reservations; done boolean:=false; st text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from public.beditour_reservations where reference=p->>'ref' and excursion='Jet ski en Cañitas' for update;
 if not found then return null;end if;
 if r.reservation_status='pending' and p->>'op' in ('yes','no') then
  begin
   update public.beditour_reservations set reservation_status=case when p->>'op'='yes' then 'confirmed' else 'cancelled' end where id=r.id returning * into r;
   done:=true;
  exception when raise_exception then
   st:=case when sqlerrm='BEDITOUR_NO_AVAILABILITY' then 'full' else 'closed' end;
  end;
 end if;
 return bt_notify.jetski_payload(r,'card')||jsonb_build_object('done',done,'state',coalesce(st,r.reservation_status),'free',beditour_private.jetski_free(r.excursion_date,r.jetski_shift,r.id));
end $$;
revoke all on function public.bt_notify_jetski(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_jetski(jsonb) to service_role;

-- Funciones compartidas: cada cambio comprueba que encontró su sitio.
do $patch$
declare x record; d text; n text;
begin
 for x in select * from (values
  ('public.bt_notify_claim(text)','''shift'',buggy_shift,','''shift'',buggy_shift,''jet'',case when jetski_shift is not null then jsonb_build_object(''shift'',jetski_shift,''single'',jetski_single,''double'',jetski_double) end,'),
  ('public.bt_notify_cash(jsonb)','when r.availability is not null then ''private''','when r.jetski_shift is not null and r.reservation_status=''pending'' then ''jetski'' when r.availability is not null then ''private'''),
  ('public.bt_notify_driver(jsonb)',' elsif held then warn',' elsif r.jetski_shift is not null and r.reservation_status=''pending'' then warn:=warn||''Falta confirmar la disponibilidad del jet ski.''::text;'||E'\n'||' elsif held then warn'),
  ('public.bt_notify_driver(jsonb)','when r.buggy_shift is not null then concat_ws(','when r.jetski_shift is not null then concat_ws('', '',case when r.jetski_single>0 then r.jetski_single||'' jet ski single'' end,case when r.jetski_double>0 then r.jetski_double||'' jet ski doble'' end)'||E'\n  '||'when r.buggy_shift is not null then concat_ws('),
  ('public.bt_notify_driver(jsonb)','r.excursion||case when r.buggy_shift is not null','r.excursion||case when r.jetski_shift is not null then '' · la actividad empieza a las ''||(array[''8:00 AM'',''12:00 PM''])[r.jetski_shift] when r.buggy_shift is not null'),
  ('bt_notify.review_due()','''Barco privado'')','''Barco privado'',''Jet ski en Cañitas'')'),
  ('bt_growth.form_step(jsonb)','''/lancha-privada'')','''/lancha-privada'',''/jet-ski-punta-cana'')'),
  ('bt_growth.hit(jsonb)','''/lancha-privada'')','''/lancha-privada'',''/jet-ski-punta-cana'')'),
  ('bt_growth.signal(jsonb)','''/lancha-privada'')','''/lancha-privada'',''/jet-ski-punta-cana'')'),
  ('bt_growth.signal(jsonb)','when ''/lancha-privada'' then ''Lancha privada''','when ''/lancha-privada'' then ''Lancha privada'' when ''/jet-ski-punta-cana'' then ''Jet ski en Cañitas''')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
