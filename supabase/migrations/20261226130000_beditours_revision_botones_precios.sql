-- La revisión de las 6:00 incluye los botones de la web y los precios que muestra. El recorrido lo hace GitHub (revision-botones.yml)
-- y deja el resultado en una publicación; aquí se lee, se prueba lo que enviaría cada formulario y se compara el precio.
alter table bt_notify.booking_checks add column fetch_id bigint, add column web jsonb;

create or replace function bt_notify.booking_launch(p_day date) returns void language plpgsql set search_path to '' as $f$
declare c record; run bt_notify.booking_checks; reqs jsonb:='[]'; d date; auth text; body jsonb; fresh boolean:=false;
 p jsonb:='{"origin":"Punta Cana","adults":2,"children":1,"infants":1,"payment_method":"cash"}';
begin
 select * into strict run from bt_notify.booking_checks where day=p_day;
 select 'Bearer '||decrypted_secret into auth from vault.decrypted_secrets where name='bt_notify_gateway';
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
  ('Barco privado','Barco privado',p||'{"tour":"barco-privado","origin":"Bayahibe","group_size":10,"policy_accepted":true}')
 ) x(name,tour,data) loop
  -- El segundo intento usa otra fecha, por si la primera estaba llena.
  select g::date into d from generate_series(p_day+case when run.attempt=1 then 8 else 26 end,p_day+75,interval '1 day') g
   where public.beditour_window(c.tour,g::date,null)->>'reason' is null order by g limit 1;
  if d is null then reqs:=reqs||jsonb_build_object('name',c.name,'error','no hay fechas abiertas en los próximos dos meses');continue;end if;
  body:=jsonb_build_object('pickup','Hotel de prueba','request_id',gen_random_uuid(),'excursion_date',d,'customer_name','Prueba Interna','whatsapp','+18095550100','email','qa@example.invalid','whatsapp_opt_in',true,'contact','whatsapp')||c.data;
  reqs:=reqs||jsonb_build_object('name',c.name,'date',d,'want',201,'id',net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation',
   headers:=jsonb_build_object('Content-Type','application/json','Authorization',auth,'x-beditours-prueba',run.ticket),body:=body,timeout_milliseconds:=25000));
 end loop;
 -- Lo que la web publicada envía al pulsar «Reservar», con el precio que muestra: así ningún precio queda fijo aquí.
 begin fresh:=(run.web->>'when')::timestamptz>now()-interval '20 hours';exception when others then fresh:=false;end;
 if fresh is not true then
  reqs:=reqs||jsonb_build_object('name','Botones de la web','error','el recorrido automático de hoy no se hizo');
 else
  for c in select value v from jsonb_array_elements(run.web->'items') loop
   if c.v?'error' then reqs:=reqs||jsonb_build_object('name','Botones · '||(c.v->>'name'),'error',c.v->>'error');
   elsif c.v?'body' then
    reqs:=reqs||jsonb_build_object('name','Web · '||(c.v->>'name'),'date',c.v#>>'{body,excursion_date}','want',201,'shown',c.v->'shown','id',net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation',
     headers:=jsonb_build_object('Content-Type','application/json','Authorization',auth,'x-beditours-prueba',run.ticket),
     body:=(c.v->'body')||jsonb_build_object('request_id',gen_random_uuid()),timeout_milliseconds:=25000));
   end if;
  end loop;
 end if;
 for c in select unnest(array['isla-saona','saona-vip-4-playas','isla-catalina','santo-domingo','samana','buggy','jet-ski-punta-cana','lancha-privada','barco-privado','delfines-punta-cana']) slug loop
  reqs:=reqs||jsonb_build_object('name','Página /'||c.slug,'want',200,'id',net.http_get(url:='https://beditours.com/'||c.slug,timeout_milliseconds:=20000));
 end loop;
 update bt_notify.booking_checks set requests=reqs where day=p_day;
end $f$;

create or replace function bt_notify.booking_check() returns text language plpgsql set search_path to '' as $f$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date; run bt_notify.booking_checks; bad text; w jsonb;
begin
 select * into run from bt_notify.booking_checks where day=d for update;
 if not found then
  delete from bt_notify.booking_checks where day<d-60;
  insert into bt_notify.booking_checks(day,fetch_id) values(d,net.http_get(url:='https://github.com/yoel-berroa/Beditour./releases/download/revision-diaria/botones.json',timeout_milliseconds:=30000));return 'iniciada';
 end if;
 if run.web is null and run.result is null then
  if run.started>now()-interval '35 seconds' then return 'esperando';end if;
  begin select content::jsonb into w from net._http_response where id=run.fetch_id and status_code=200;exception when others then w:=null;end;
  update bt_notify.booking_checks set web=coalesce(w,'{}'),started=now() where day=d;
  perform bt_notify.booking_start(d);return 'probando';
 end if;
 if run.result='bien' then return 'bien';end if;
 if run.result is null then
  if run.started>now()-interval '1 minute' then return 'esperando';end if;
  select string_agg('• '||(q->>'name')||coalesce(' ('||to_char((q->>'date')::date,'DD/MM')||')','')||': '||coalesce(q->>'error',
    case when h.id is null then 'sin respuesta' when h.timed_out then 'tardó demasiado' when h.status_code is null then 'no se pudo conectar'
     when h.status_code=201 then 'la página muestra US$'||(q->>'shown')||' y la reserva se registra por US$'||coalesce(substring(h.content from '"total_usd":([0-9.]+)'),'?')
     else 'error '||h.status_code||coalesce(', '||left(substring(h.content from '"message":"([^"]*)"'),160),'') end),E'\n')
   into bad from jsonb_array_elements(run.requests) q left join net._http_response h on h.id=(q->>'id')::bigint
   where q?'error' or h.status_code is distinct from (q->>'want')::int
    or q?'shown' and substring(h.content from '"total_usd":([0-9.]+)')::numeric is distinct from (q->>'shown')::numeric;
  if jsonb_array_length(run.requests)=0 then bad:=coalesce(bad||E'\n','')||'• La revisión no se completó.';end if;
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
select cron.schedule('beditours-revision-reservas','0,2,4,6,8,10,12 10 * * *','select bt_notify.booking_check()');
