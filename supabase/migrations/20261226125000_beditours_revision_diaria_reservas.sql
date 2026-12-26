-- Revisión diaria de reservas (6:00 RD): cada excursión pasa por create-reservation y la base deshace la reserva en el acto.
-- Si algo falla dos veces seguidas, avisa al propietario por Telegram. No guarda reservas ni avisa a clientes.
create table bt_notify.booking_checks(
 day date primary key, ticket uuid not null default gen_random_uuid(), attempt int not null default 1, started timestamptz not null default now(),
 requests jsonb not null default '[]', result text, detail text, finished timestamptz, notice uuid);
alter table bt_notify.booking_checks enable row level security;
revoke all on bt_notify.booking_checks from public,anon,authenticated;

-- Los avisos sueltos al propietario pasan a ser uno por día y por tipo.
alter table bt_notify.rate_notices add column kind text not null default 'tasa' check(kind in('tasa','reservas'));
alter table bt_notify.rate_notices drop constraint rate_notices_day_key;
alter table bt_notify.rate_notices add constraint rate_notices_day_kind_key unique(day,kind);
create function bt_notify.owner_notice(p_kind text,p_text text) returns uuid language plpgsql set search_path to '' as $f$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date; n uuid;
begin
 insert into bt_notify.rate_notices as r(day,kind,text) values(d,p_kind,left(trim(p_text),2500))
  on conflict(day,kind) do update set text=excluded.text,made=now(),claimed=null where r.sent is null returning id into n;
 if n is null then return null;end if;
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/aviso-tasa',
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='bt_notify_gateway')),
  body:=jsonb_build_object('id',n),timeout_milliseconds:=20000);
 return n;
end $f$;
create or replace function bt_notify.rate_report(p_text text) returns text language sql set search_path to '' as $f$
 select case when bt_notify.owner_notice('tasa',p_text) is null then 'ya enviado hoy' else 'en camino' end $f$;
revoke all on function bt_notify.owner_notice(text,text),bt_notify.rate_report(text) from public,anon,authenticated;

create function public.bt_notify_booking_ticket(p_ticket uuid) returns boolean language sql stable security definer set search_path to '' as $f$
 select exists(select from bt_notify.booking_checks where ticket=p_ticket and result is null and started>now()-interval '5 minutes') $f$;
-- Inserta con el mismo rol y las mismas columnas que una reserva real y siempre lo deshace.
create function public.bt_notify_booking_try(p_ticket uuid,p_row jsonb) returns jsonb language plpgsql set search_path to '' as $f$
declare r public.beditour_reservations; k text; done boolean:=false; code text; msg text;
begin
 if public.bt_notify_booking_ticket(p_ticket) is not true then return jsonb_build_object('code','42501','message','BAD_TICKET');end if;
 begin
  select string_agg(quote_ident(x),',') into k from jsonb_object_keys(p_row) x;
  execute format('insert into public.beditour_reservations(%s) select %s from jsonb_populate_record(null::public.beditour_reservations,$1) returning *',k,k) into r using p_row;
  done:=true;
  raise exception 'UNDO';
 exception when others then code:=sqlstate;msg:=sqlerrm;end;
 if not done then return jsonb_build_object('code',code,'message',msg);end if;
 return jsonb_build_object('row',jsonb_build_object('tracking_key',r.tracking_key,'availability',r.availability,'paypal_link',r.paypal_link,'reference',r.reference,'total_usd',r.total_usd,
  'passenger_count',r.passenger_count,'reservation_status',r.reservation_status,'payment_status',r.payment_status,'email_notice',r.email_notice,'whatsapp_notice',r.whatsapp_notice));
end $f$;
revoke all on function public.bt_notify_booking_ticket(uuid),public.bt_notify_booking_try(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_booking_ticket(uuid),public.bt_notify_booking_try(uuid,jsonb) to service_role;

create function bt_notify.booking_launch(p_day date) returns void language plpgsql set search_path to '' as $f$
declare c record; run bt_notify.booking_checks; reqs jsonb:='[]'; d date; auth text; body jsonb; hotel text;
 p jsonb:='{"origin":"Punta Cana","adults":2,"children":1,"infants":1,"payment_method":"cash"}';
 dol jsonb:='{"tour":"delfines-punta-cana","origin":"Punta Cana","qty":[1,1,0,0,0],"slot":"3","quote_version":"dolphin-2026-12-21-v3","expected_total":240,"payment_method":"cash","pickup":"Majestic Mirage"}';
begin
 select * into strict run from bt_notify.booking_checks where day=p_day;
 select 'Bearer '||decrypted_secret into auth from vault.decrypted_secrets where name='bt_notify_gateway';
 select r.hotel into hotel from beditour_private.dolphin_routes r where r.route->>'zone'='Bayahibe' order by 1 limit 1;
 for c in select * from (values
  ('Isla Saona','Isla Saona',p||'{"tour":"isla-saona"}'),
  ('Isla Saona con PayPal','Isla Saona',p||'{"tour":"isla-saona","payment_method":"paypal"}'),
  ('Isla Saona desde Bayahibe','Isla Saona',p||'{"tour":"isla-saona","origin":"Bayahibe","transport":"pickup"}'),
  ('Isla Saona desde Santo Domingo','Isla Saona',p||'{"tour":"isla-saona","origin":"Santo Domingo","adults":6}'),
  ('Saona VIP','Saona Vip 4 playas',p||'{"tour":"saona-vip-4-playas"}'),
  ('Saona VIP desde Bayahibe','Saona Vip 4 playas',p||'{"tour":"saona-vip-4-playas","origin":"Bayahibe"}'),
  ('Isla Catalina','Isla Catalina',p||'{"tour":"isla-catalina"}'),
  ('Isla Catalina desde Bayahibe','Isla Catalina',p||'{"tour":"isla-catalina","origin":"Bayahibe"}'),
  ('Santo Domingo con tarjeta','Santo Domingo',p||'{"tour":"santo-domingo","payment_method":"card"}'),
  ('Santo Domingo desde Bayahibe','Santo Domingo',p||'{"tour":"santo-domingo","origin":"Bayahibe"}'),
  ('Samaná','Samaná',p||'{"tour":"samana"}'),
  ('Buggy','Buggy',p||'{"tour":"buggy","buggy_shift":2,"group_size":14,"buggy_double":1,"buggy_family":1,"buggy_kayo":1,"buggy_kayo_family":1,"buggy_atv":1}'),
  ('Jet ski','Jet ski en Cañitas',p||'{"tour":"jet-ski-punta-cana","jetski_shift":1,"jetski_single":1,"jetski_double":0,"policy_accepted":true}'),
  ('Lancha privada','Lancha privada',p||'{"tour":"lancha-privada","origin":"Bayahibe","group_size":4,"policy_accepted":true}'),
  ('Barco privado','Barco privado',p||'{"tour":"barco-privado","origin":"Bayahibe","group_size":10,"policy_accepted":true}'),
  ('Delfines','Delfines en Punta Cana',dol),
  ('Delfines con tarjeta','Delfines en Punta Cana',dol||'{"payment_method":"card"}'),
  ('Delfines desde Bayahibe','Delfines en Punta Cana',dol||jsonb_build_object('origin','Bayahibe','slot','B','expected_total',270,'pickup',hotel))
 ) x(name,tour,data) loop
  -- El segundo intento usa otra fecha, por si la primera estaba llena.
  select g::date into d from generate_series(p_day+case when run.attempt=1 then 8 else 26 end,p_day+75,interval '1 day') g
   where public.beditour_window(c.tour,g::date,null)->>'reason' is null and (c.name<>'Delfines desde Bayahibe' or extract(isodow from g) in(1,4)) order by g limit 1;
  if d is null then reqs:=reqs||jsonb_build_object('name',c.name,'error','no hay fechas abiertas en los próximos dos meses');continue;end if;
  body:=jsonb_build_object('pickup','Hotel de prueba','request_id',gen_random_uuid(),'excursion_date',d,'customer_name','Prueba Interna','whatsapp','+18095550100','email','qa@example.invalid','whatsapp_opt_in',true,'contact','whatsapp')||c.data;
  reqs:=reqs||jsonb_build_object('name',c.name,'date',d,'want',201,'id',net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation',
   headers:=jsonb_build_object('Content-Type','application/json','Authorization',auth,'x-beditours-prueba',run.ticket),body:=body,timeout_milliseconds:=25000));
 end loop;
 for c in select unnest(array['isla-saona','saona-vip-4-playas','isla-catalina','santo-domingo','samana','buggy','jet-ski-punta-cana','lancha-privada','barco-privado','delfines-punta-cana']) slug loop
  reqs:=reqs||jsonb_build_object('name','Página /'||c.slug,'want',200,'id',net.http_get(url:='https://beditours.com/'||c.slug,timeout_milliseconds:=20000));
 end loop;
 update bt_notify.booking_checks set requests=reqs where day=p_day;
end $f$;

-- Si no se puede ni preparar la revisión, también cuenta como fallo y se avisa.
create function bt_notify.booking_start(p_day date) returns void language plpgsql set search_path to '' as $f$
begin
 perform bt_notify.booking_launch(p_day);
exception when others then
 update bt_notify.booking_checks set requests=jsonb_build_array(jsonb_build_object('name','Revisión','error',left(sqlerrm,160))) where day=p_day;
end $f$;

create function bt_notify.booking_check() returns text language plpgsql set search_path to '' as $f$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date; run bt_notify.booking_checks; bad text;
begin
 select * into run from bt_notify.booking_checks where day=d for update;
 if not found then
  delete from bt_notify.booking_checks where day<d-60;
  insert into bt_notify.booking_checks(day) values(d);perform bt_notify.booking_start(d);return 'iniciada';
 end if;
 if run.result='bien' then return 'bien';end if;
 if run.result is null then
  if run.started>now()-interval '1 minute' then return 'esperando';end if;
  select string_agg('• '||(q->>'name')||coalesce(' ('||to_char((q->>'date')::date,'DD/MM')||')','')||': '||coalesce(q->>'error',
    case when h.id is null then 'sin respuesta' when h.timed_out then 'tardó demasiado' when h.status_code is null then 'no se pudo conectar'
     else 'error '||h.status_code||coalesce(', '||left(substring(h.content from '"message":"([^"]*)"'),160),'') end),E'\n')
   into bad from jsonb_array_elements(run.requests) q left join net._http_response h on h.id=(q->>'id')::bigint
   where q?'error' or h.status_code is distinct from (q->>'want')::int;
  if jsonb_array_length(run.requests)<28 then bad:=coalesce(bad||E'\n','')||'• La revisión no se completó.';end if;
  if bad is null then update bt_notify.booking_checks set result='bien',finished=now() where day=d;return 'bien';end if;
  if run.attempt=1 then
   update bt_notify.booking_checks set attempt=2,ticket=gen_random_uuid(),started=now(),detail=bad where day=d;
   perform bt_notify.booking_start(d);return 'segundo intento';
  end if;
  update bt_notify.booking_checks set result='falla',detail=bad,finished=now() where day=d;
 else bad:=run.detail;end if;
 update bt_notify.booking_checks set notice=coalesce(bt_notify.owner_notice('reservas',E'⚠️ Revisión diaria de reservas\nEstas pruebas fallaron dos veces seguidas. Puede que los clientes no puedan reservar:\n\n'||bad||E'\n\nNo se guardó ninguna reserva de prueba. Pásale este mensaje a Claude para corregirlo.'),notice) where day=d;
 return 'falla';
end $f$;
revoke all on function bt_notify.booking_launch(date),bt_notify.booking_start(date),bt_notify.booking_check() from public,anon,authenticated;
-- 10:00 UTC = 6:00 en Santo Domingo. Las pasadas siguientes leen el resultado, repiten y avisan.
select cron.schedule('beditours-revision-reservas','0,3,6,9,12 10 * * *','select bt_notify.booking_check()');
