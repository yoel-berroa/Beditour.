-- Pago sospechoso: se retiene sin cobrar y se pide al cliente una foto con su documento. La foto no se guarda aquí: pasa a Telegram.
alter table bt_notify.payer_checks add column pay_link uuid, add column token uuid not null unique default gen_random_uuid(), add column reasons text[] not null default '{}', add column country text,
 add column auth_id text, add column held boolean, add column deadline timestamptz, add column uploads smallint not null default 0, add column photo_msg bigint, add column photo_at timestamptz,
 add column amount integer, add column agreed jsonb, add column with_photo boolean not null default false,
 add column expired boolean not null default false, add column settled text check(settled in ('charged','released','failed')), add column tries smallint not null default 0;

-- Tarjeta propia o de otra persona, según declara quien paga.
alter table bt_notify.consents add column owner text not null default 'own' check(owner in ('own','friend','family','partner','other'));
-- Con foto: tarjeta ajena, nombre distinto o rechazo previo. En lo demás basta confirmar que el dueño está de acuerdo.
create function bt_notify.needs_photo(r text[]) returns boolean language sql immutable set search_path to '' as $f$ select r && array['friend','family','partner','other','name','before'] $f$;
revoke all on function bt_notify.needs_photo(text[]) from public,anon,authenticated;

-- Hora de recogida: la que registró el titular; si no, la del hotel (delfines) o el inicio del turno (buggy). Las demás dependen del hotel: se toma 6:30 AM, la más temprana.
create function bt_notify.pickup_at(r public.beditour_reservations) returns timestamptz language sql stable set search_path to '' as $f$
 select (r.excursion_date+coalesce((select c.pickup_time from bt_notify.contact c where c.booking=r.id),
  (r.dolphin#>>array['route','slots',coalesce(r.dolphin->>'final',r.dolphin->>'offer',r.dolphin->>'requested'),'0'])::time,
  case r.buggy_shift when 1 then time '07:10' when 2 then time '10:10' when 3 then time '13:10' end,time '06:30')) at time zone 'America/Santo_Domingo'
$f$;
revoke all on function bt_notify.pickup_at(public.beditour_reservations) from public,anon,authenticated;

create or replace function bt_notify.payer_job(p_check uuid,p_kind text,p_channel text) returns void language plpgsql security definer set search_path to '' as $f$
begin
 insert into bt_notify.jobs(booking,channel,revision,payload)
 select r.id,p_channel,200000+(select count(*) from bt_notify.jobs j where j.booking=r.id and j.channel=p_channel and j.revision>=200000)::int,
  jsonb_build_object('kind',p_kind,'id',c.id,'reference',r.reference,'customer',r.customer_name,'payer',c.payer,'country',c.country,'reasons',c.reasons,'held',c.held,'until',c.deadline,'token',c.token,'photo',c.photo_at is not null,'need_photo',bt_notify.needs_photo(c.reasons),'amount',c.amount,'tour',r.excursion,'date',r.excursion_date,'total',r.total_usd,'phone',r.whatsapp,'email',r.email,'consent',r.whatsapp_opt_in_at is not null,'lang',r.notice_lang,'link',c.pay_link)
 from bt_notify.payer_checks c join public.beditour_reservations r on r.id=c.booking where c.id=p_check and (p_channel<>'client' or r.email like '%_@_%') on conflict do nothing;
 begin perform bt_notify.wake('drain');exception when others then null;end;
end $f$;

create or replace function public.beditour_payer(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare b uuid; l uuid:=(p->>'link')::uuid; main boolean:=true; r public.beditour_reservations; c bt_notify.payer_checks; ok boolean; k text; why text[]; whose text; today date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select id into b from public.beditour_reservations where paypal_link=l;
 if b is null then main:=false;select booking into b from public.beditour_balances where link=l;end if;
 if b is null then raise exception 'enlace';end if;
 select * into r from public.beditour_reservations where id=b for key share;
 if p->>'op'='accept' then
  if (select count(*) from bt_notify.consents where booking=b)<40 then
   insert into bt_notify.consents(booking,version,statement,method,ip,agent,owner) values(b,p->>'version',left(p->>'statement',500),p->>'method',left(p->>'ip',64),left(p->>'agent',300),coalesce(p->>'owner','own'));
  end if;
  return '{"ok":true}'::jsonb;
 elsif p->>'op'='settled' then
  update bt_notify.payer_checks set settled=p->>'outcome' where booking=b and order_id=p->>'order' and settled is null returning * into c;
  if found and c.held then
   if c.settled='charged' then perform bt_notify.payer_job(c.id,'id_ok','client');perform bt_notify.payer_job(c.id,'id_charged','telegram');
   elsif c.settled='released' then perform bt_notify.payer_job(c.id,'id_no','client');
   else perform bt_notify.payer_job(c.id,'id_failed','telegram');end if;
  end if;
  return '{"ok":true}'::jsonb;
 elsif p->>'op'='hold' then
  -- Plazo: 1 hora antes de la recogida y como máximo 48 horas, porque PayPal garantiza la retención 3 días.
  update bt_notify.payer_checks set held=coalesce(held,false) or (p->>'held')::boolean,auth_id=coalesce(p->>'auth',auth_id),amount=(p->>'amount')::int,
   deadline=coalesce(deadline,least(now()+interval '48 hours',greatest(now()+interval '30 minutes',bt_notify.pickup_at(r)-interval '1 hour')))
   where booking=b and order_id=p->>'order' returning * into c;
  if not found then raise exception 'orden';end if;
  if c.told is null and c.decision is null then
   update bt_notify.payer_checks set told='hold' where id=c.id;
   if (select count(*) from bt_notify.payer_checks where booking=b and told is not null)<=8 then
    perform bt_notify.payer_job(c.id,'id_hold','telegram');perform bt_notify.payer_job(c.id,'id_request','client');
   end if;
  end if;
 else
  insert into bt_notify.payer_checks(booking,order_id,pay_link,payer,same,paid,auth,country) values(b,p->>'order',l,left(p->>'payer',200),(p->>'same')::boolean,coalesce((p->>'paid')::boolean,false),nullif(p->'auth','null'),left(p->>'country',2))
  on conflict(order_id) do update set payer=coalesce(excluded.payer,payer_checks.payer),same=coalesce(excluded.same,payer_checks.same),paid=payer_checks.paid or excluded.paid,auth=coalesce(excluded.auth,payer_checks.auth),country=coalesce(excluded.country,payer_checks.country)
  where payer_checks.booking=b returning * into c;
  if c.id is null then raise exception 'orden';end if;
 end if;
 ok:=coalesce(c.decision='ok',false) or exists(select from bt_notify.payer_checks x where x.booking=b and x.decision='ok' and lower(x.payer)=lower(c.payer));
 if not ok and not c.paid and c.decision is null and c.told is null then
  whose:=coalesce((select z.owner from bt_notify.consents z where z.booking=b order by z.id desc limit 1),'own');
  why:=array_remove(array[
   case when whose<>'own' then whose when c.same is false then 'name' end,
   case when main and r.total_usd>=500 and r.excursion_date<=today+1 then 'soon' end,
   case when exists(select from bt_notify.payer_checks x where x.booking=b and x.id<>c.id and x.decision='no') then 'before' end,
   case when exists(select from bt_notify.payer_checks x join public.beditour_reservations q on q.id=x.booking where x.id<>c.id and not x.paid and x.created>now()-interval '7 days'
     and (q.id=b or lower(q.email)=lower(r.email) or q.whatsapp=r.whatsapp) and lower(x.payer)<>lower(c.payer)) then 'several' end],null);
  update bt_notify.payer_checks set reasons=why where id=c.id returning * into c;
 end if;
 if c.paid then
  k:=case when c.decision is not null then null when c.same is null then 'payer_unknown' when not c.same and not ok then 'payer_late' end;
  if k is not null and c.told is distinct from k then update bt_notify.payer_checks set told=k where id=c.id;perform bt_notify.payer_job(c.id,k,'telegram');end if;
 end if;
 return jsonb_build_object('allow',c.decision is distinct from 'no' and (ok or c.paid or c.reasons='{}'),'decision',c.decision,'token',c.token,'until',c.deadline,'sent',c.photo_at is not null,'told',c.told is not null,'friend',c.reasons && array['friend','family','partner','other'],'held',c.held is true);
end $f$;

-- Bot: decidir, anotar cobros que faltan por resolver.
create or replace function public.bt_notify_payer(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare c bt_notify.payer_checks; r public.beditour_reservations; fresh boolean; out jsonb;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'op'='unsettled' then
  with u as (update bt_notify.payer_checks set tries=tries+1 where held and decision is not null and settled is null and tries<12 returning pay_link)
   select coalesce(jsonb_agg(pay_link),'[]') into out from u;
  for c in update bt_notify.payer_checks set settled='failed' where held and decision is not null and settled is null and tries>=12 returning * loop perform bt_notify.payer_job(c.id,'id_failed','telegram');end loop;
  return out;
 end if;
 if p->>'choice' not in ('ok','no') then return null;end if;
 -- Una sola decisión: después se mueve dinero.
 update bt_notify.payer_checks set decision=p->>'choice',decided=now() where id=(p->>'id')::uuid and not paid and decision is null returning * into c;
 fresh:=found;
 if not fresh then select * into c from bt_notify.payer_checks where id=(p->>'id')::uuid;if not found then return null;end if;end if;
 select * into r from public.beditour_reservations where id=c.booking;
 if fresh and c.held is not true then perform bt_notify.payer_job(c.id,case c.decision when 'ok' then 'payer_ok' else 'id_no' end,'client');end if;
 return jsonb_build_object('fresh',fresh,'paid',c.paid,'held',c.held is true,'settled',c.settled,'expired',c.expired,'photo_msg',c.photo_msg,'decision',c.decision,'reference',r.reference,'customer',r.customer_name,'payer',c.payer,'tour',r.excursion,'date',r.excursion_date,'phone',r.whatsapp,'email',r.email,'consent',r.whatsapp_opt_in_at is not null,'lang',r.notice_lang,'link',c.pay_link);
end $f$;

-- Página /verificar. claim reserva un envío; sent lo confirma cuando Telegram lo recibió.
create function public.beditour_identity(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare c bt_notify.payer_checks; r public.beditour_reservations; live boolean; old bigint;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into c from bt_notify.payer_checks where token=(p->>'token')::uuid and told is not null for update;
 if not found then return null;end if;
 select * into r from public.beditour_reservations where id=c.booking;
 live:=c.decision is null and not c.paid and c.deadline>now() and c.uploads<4;
 if p->>'op'='claim' then
  if not live then return jsonb_build_object('error',true);end if;
  update bt_notify.payer_checks set uploads=uploads+1 where id=c.id;
 elsif p->>'op'='sent' then
  old:=c.photo_msg;
  update bt_notify.payer_checks set photo_msg=(p->>'message')::bigint,photo_at=now(),with_photo=(p->>'photo')::boolean,
   agreed=jsonb_build_object('at',now(),'statement',left(p->>'statement',500),'ip',left(p->>'ip',64),'agent',left(p->>'agent',300)) where id=c.id returning * into c;
  return jsonb_build_object('old',old);
 end if;
 return jsonb_build_object('id',c.id,'reference',r.reference,'tour',r.excursion,'date',r.excursion_date,'lang',r.notice_lang,'open',live,'sent',c.photo_at is not null,'held',c.held is true,'until',c.deadline,'photo',bt_notify.needs_photo(c.reasons),'friend',c.reasons && array['friend','family','partner','other'],'amount',c.amount,'customer',r.customer_name,
  'state',case when c.paid or c.settled='charged' then 'charged' when c.decision='ok' then 'approved' when c.expired then 'expired' when c.decision='no' then 'rejected' end)
  ||case when p->>'op'='claim' then jsonb_build_object('payer',c.payer,'total',r.total_usd,'reasons',c.reasons,'country',c.country) else '{}' end;
end $f$;

-- Al registrar la hora de recogida (Telegram o panel) se ajusta el plazo pendiente y se avisa al cliente si aún no respondió.
create function bt_notify.pickup_changed() returns trigger language plpgsql security definer set search_path to '' as $f$
declare c bt_notify.payer_checks; r public.beditour_reservations; d timestamptz;
begin
 select * into r from public.beditour_reservations where id=new.booking;
 for c in select * from bt_notify.payer_checks where booking=new.booking and told in ('hold','remind') and decision is null and not paid for update loop
  d:=least(c.created+interval '48 hours',greatest(now()+interval '30 minutes',bt_notify.pickup_at(r)-interval '1 hour'));
  if d is distinct from c.deadline then
   update bt_notify.payer_checks set deadline=d,told='hold' where id=c.id;
   if c.photo_at is null then perform bt_notify.payer_job(c.id,'id_request','client');end if;
  end if;
 end loop;
 return null;
exception when others then raise warning 'pickup: %',sqlerrm;return null;
end $f$;
revoke all on function bt_notify.pickup_changed() from public,anon,authenticated;
create trigger bt_pickup_changed after update of pickup_time on bt_notify.contact for each row when (new.pickup_time is distinct from old.pickup_time) execute function bt_notify.pickup_changed();

-- Datos para comunicar la recogida; la hora anterior se conserva para avisar del cambio.
alter table bt_notify.contact add column previous_time time;
create function bt_notify.keep_pickup() returns trigger language plpgsql set search_path to '' as $f$
begin new.previous_time:=old.pickup_time;return new;end $f$;
revoke all on function bt_notify.keep_pickup() from public,anon,authenticated;
create trigger bt_keep_pickup before update of pickup_time on bt_notify.contact for each row when (new.pickup_time is distinct from old.pickup_time) execute function bt_notify.keep_pickup();
create function public.bt_notify_pickup(p jsonb) returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 return (select jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'phone',r.whatsapp,'email',r.email,'consent',r.whatsapp_opt_in_at is not null,'lang',r.notice_lang,
   'time',c.pickup_time,'old',c.previous_time,'place',coalesce(c.meeting,r.pickup),'cancelled',r.reservation_status='cancelled','past',r.excursion_date<bt_notify.checkin_today(),
   'limit',(select x.deadline from bt_notify.payer_checks x where x.booking=r.id and x.told in ('hold','remind') and x.decision is null and not x.paid order by x.created desc limit 1))
  from public.beditour_reservations r left join bt_notify.contact c on c.booking=r.id where r.reference=p->>'ref');
end $f$;
revoke all on function public.bt_notify_pickup(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_pickup(jsonb) to service_role;

create function bt_notify.identity_expire() returns void language plpgsql security definer set search_path to '' as $f$
declare c bt_notify.payer_checks;
begin
 -- Respondió a tiempo y falta decidir: un recordatorio.
 for c in update bt_notify.payer_checks set told='remind' where told='hold' and decision is null and not paid and photo_at is not null and deadline<now()+interval '30 minutes' and photo_at<now()-interval '15 minutes' returning * loop
  perform bt_notify.payer_job(c.id,'id_remind','telegram');
 end loop;
 for c in update bt_notify.payer_checks set decision='no',decided=now(),expired=true where told in ('hold','remind') and decision is null and not paid
   and (case when photo_at is null then deadline else created+interval '70 hours' end)<now() returning * loop
  perform bt_notify.payer_job(c.id,'id_expired','telegram');
  if c.held is not true then perform bt_notify.payer_job(c.id,'id_no','client');end if;
 end loop;
end $f$;
revoke all on function public.beditour_identity(jsonb),bt_notify.identity_expire() from public,anon,authenticated;
grant execute on function public.beditour_identity(jsonb) to service_role;

do $do$
declare s text; a text;
begin
 s:=pg_get_functiondef('public.bt_notify_checkin(jsonb)'::regprocedure);a:='''decision'',y.decision,';
 if position(a in s)=0 then raise exception 'prueba';end if;
 execute replace(s,a,a||'''identity'',case when y.decision=''ok'' and y.with_photo then y.decided end,''agreed'',y.agreed,');
 s:=pg_get_functiondef('bt_notify.recover()'::regprocedure);a:='perform bt_notify.wake(''health'');end if;';
 if position(a in s)=0 or position('idsettle' in s)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(s,a,a||$x$
 begin
  perform bt_notify.identity_expire();
  if exists(select from bt_notify.payer_checks where held and decision is not null and settled is null) and not exists(select from bt_notify.calls where kind='idsettle' and made>now()-interval '3 minutes') then perform bt_notify.wake('idsettle');end if;
 exception when others then raise warning 'identity: %',sqlerrm;end;$x$);
end $do$;
