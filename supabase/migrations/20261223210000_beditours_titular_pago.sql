-- Titular del pago: compara el nombre que da PayPal con el de la reserva y guarda la aceptación del cliente al pagar.
create table bt_notify.payer_checks(
 id uuid primary key default gen_random_uuid(),
 booking uuid not null references public.beditour_reservations(id) on delete cascade,
 order_id text not null unique check(length(order_id)<=40), payer text check(length(payer)<=200), same boolean, paid boolean not null default false, auth jsonb,
 told text, decision text check(decision in ('ok','no')), decided timestamptz, created timestamptz not null default now());
create index on bt_notify.payer_checks(booking);
create table bt_notify.consents(
 id bigint generated always as identity primary key,
 booking uuid not null references public.beditour_reservations(id) on delete cascade,
 at timestamptz not null default clock_timestamp(), version text not null, statement text not null check(length(statement)<=500), method text, ip text check(length(ip)<=64), agent text check(length(agent)<=300));
create index on bt_notify.consents(booking);
alter table bt_notify.payer_checks enable row level security;
alter table bt_notify.consents enable row level security;
revoke all on bt_notify.payer_checks,bt_notify.consents from public,anon,authenticated;

create function bt_notify.payer_job(p_check uuid,p_kind text,p_channel text) returns void language plpgsql security definer set search_path to '' as $f$
begin
 insert into bt_notify.jobs(booking,channel,revision,payload)
 select r.id,p_channel,200000+(select count(*) from bt_notify.jobs j where j.booking=r.id and j.channel=p_channel and j.revision>=200000)::int,
  jsonb_build_object('kind',p_kind,'id',c.id,'reference',r.reference,'customer',r.customer_name,'payer',c.payer,'tour',r.excursion,'date',r.excursion_date,'total',r.total_usd,'phone',r.whatsapp,'email',r.email,'consent',r.whatsapp_opt_in_at is not null,'lang',r.notice_lang,
   'link',coalesce((select b.link from public.beditour_balances b where b.booking=r.id and b.paypal_order_id=c.order_id),r.paypal_link))
 from bt_notify.payer_checks c join public.beditour_reservations r on r.id=c.booking where c.id=p_check and (p_channel<>'client' or r.email like '%_@_%') on conflict do nothing;
 begin perform bt_notify.wake('drain');exception when others then null;end;
end $f$;

-- Solo la llama la función de cobro. allow=false: el pago no se cobra hasta que el titular del negocio lo acepte.
create function public.beditour_payer(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare b uuid; c bt_notify.payer_checks; ok boolean; k text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select id into b from public.beditour_reservations where paypal_link=(p->>'link')::uuid;
 if b is null then select booking into b from public.beditour_balances where link=(p->>'link')::uuid;end if;
 if b is null then raise exception 'enlace';end if;
 perform 1 from public.beditour_reservations where id=b for key share;
 if p->>'op'='accept' then
  if (select count(*) from bt_notify.consents where booking=b)<40 then
   insert into bt_notify.consents(booking,version,statement,method,ip,agent) values(b,p->>'version',left(p->>'statement',500),p->>'method',left(p->>'ip',64),left(p->>'agent',300));
  end if;
  return '{"ok":true}'::jsonb;
 end if;
 insert into bt_notify.payer_checks(booking,order_id,payer,same,paid,auth) values(b,p->>'order',left(p->>'payer',200),(p->>'same')::boolean,coalesce((p->>'paid')::boolean,false),nullif(p->'auth','null'))
 on conflict(order_id) do update set payer=coalesce(excluded.payer,payer_checks.payer),same=coalesce(excluded.same,payer_checks.same),paid=payer_checks.paid or excluded.paid,auth=coalesce(excluded.auth,payer_checks.auth)
 where payer_checks.booking=b returning * into c;
 if c.id is null then raise exception 'orden';end if;
 -- Vale para el mismo pagador en esta reserva, aunque empiece otra orden.
 ok:=c.same is distinct from false or exists(select from bt_notify.payer_checks x where x.booking=b and x.decision='ok' and lower(x.payer)=lower(c.payer));
 k:=case when c.paid and c.same is null then 'payer_unknown' when ok then null when c.paid then 'payer_late' else 'payer_hold' end;
 if k is not null and c.told is distinct from k and c.decision is null then
  update bt_notify.payer_checks set told=k where id=c.id;
  if (select count(*) from bt_notify.payer_checks where booking=b and told is not null)<=8 then perform bt_notify.payer_job(c.id,k,'telegram');end if;
 end if;
 return jsonb_build_object('allow',ok);
end $f$;

create function public.bt_notify_payer(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare c bt_notify.payer_checks; r public.beditour_reservations; fresh boolean;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'choice' not in ('ok','no') then return null;end if;
 update bt_notify.payer_checks set decision=p->>'choice',decided=now() where id=(p->>'id')::uuid and not paid and decision is distinct from p->>'choice' returning * into c;
 fresh:=found;
 if not fresh then select * into c from bt_notify.payer_checks where id=(p->>'id')::uuid;if not found then return null;end if;end if;
 select * into r from public.beditour_reservations where id=c.booking;
 if fresh and c.decision='ok' then perform bt_notify.payer_job(c.id,'payer_ok','client');end if;
 return jsonb_build_object('fresh',fresh,'paid',c.paid,'decision',c.decision,'reference',r.reference,'customer',r.customer_name,'payer',c.payer,'tour',r.excursion,'date',r.excursion_date,'phone',r.whatsapp,'email',r.email,'consent',r.whatsapp_opt_in_at is not null,'lang',r.notice_lang,
  'link',coalesce((select b.link from public.beditour_balances b where b.booking=r.id and b.paypal_order_id=c.order_id),r.paypal_link));
end $f$;
revoke all on function bt_notify.payer_job(uuid,text,text),public.beditour_payer(jsonb),public.bt_notify_payer(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_payer(jsonb),public.bt_notify_payer(jsonb) to service_role;

-- La prueba de servicio incluye al pagador y la aceptación.
do $do$
declare s text:=pg_get_functiondef('public.bt_notify_checkin(jsonb)'::regprocedure); a text:='''policy'',r.policy_accepted_at,';
begin
 if position(a in s)=0 then raise exception 'prueba';end if;
 execute replace(s,a,a||'
   ''balance_capture'',(select v.paypal_capture_id from public.beditour_balances v where v.booking=r.id),''balance_received'',(select v.paypal_received_usd from public.beditour_balances v where v.booking=r.id),''balance_at'',(select v.paypal_received_at from public.beditour_balances v where v.booking=r.id),
   ''payers'',(select coalesce(jsonb_agg(jsonb_build_object(''payer'',y.payer,''same'',y.same,''decision'',y.decision,''auth'',y.auth) order by y.created),''[]'') from bt_notify.payer_checks y where y.booking=r.id and y.paid),
   ''consents'',(select coalesce(jsonb_agg(jsonb_build_object(''at'',z.at,''statement'',z.statement,''ip'',z.ip,''agent'',z.agent) order by z.at),''[]'') from (select * from bt_notify.consents where booking=r.id order by at desc limit 3) z),');
end $do$;
