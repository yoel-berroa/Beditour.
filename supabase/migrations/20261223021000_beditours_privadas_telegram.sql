-- Aprobar o rechazar privadas desde Telegram. Reutiliza exactamente las reglas del panel (manage).
do $do$
declare src text:=pg_get_functiondef('beditour_private.manage(jsonb)'::regprocedure); neu text;
begin
 neu:=replace(src,' if not beditour_private.is_admin() then raise insufficient_privilege; end if;','');
 if neu=src then raise exception 'definición inesperada'; end if;
 neu:=replace(neu,'beditour_private.manage(cmd jsonb)','beditour_private.manage_core(cmd jsonb)');
 execute neu;
end $do$;
revoke all on function beditour_private.manage_core(jsonb) from public, anon, authenticated, service_role;
create or replace function beditour_private.manage(cmd jsonb) returns jsonb
 language plpgsql security definer set search_path to '' as $f$
begin
 if not beditour_private.is_admin() then raise insufficient_privilege; end if;
 return beditour_private.manage_core(cmd);
end $f$;

-- Cada confirmación es de un solo uso, vence a los 10 minutos y queda registrada.
create table bt_notify.private_intents(
 id uuid primary key default gen_random_uuid(),
 booking uuid not null references public.beditour_reservations(id) on delete cascade,
 action text not null check(action in ('approve','reject')),
 vessel text, late boolean not null default false, version timestamptz not null,
 created timestamptz not null default now(), done timestamptz, result text);
create index bt_notify_private_intents_booking on bt_notify.private_intents(booking);
alter table bt_notify.private_intents enable row level security;
revoke all on bt_notify.private_intents from public, anon, authenticated, service_role;

create function public.bt_notify_private(p jsonb) returns jsonb
 language plpgsql security definer set search_path to '' as $f$
declare op text:=p->>'op'; r public.beditour_reservations; i bt_notify.private_intents; act text:=p->>'action'; u text; why text; d date;
 rd timestamp:=clock_timestamp() at time zone 'America/Santo_Domingo'; problem text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 if op='list' then
  return coalesce((select jsonb_agg(to_jsonb(z) order by z.date,z.ref) from (select reference ref,excursion tour,coalesce(proposed_date,excursion_date) date,customer_name customer,availability state,total_usd total
   from public.beditour_reservations where availability in ('requested','proposed') order by excursion_date limit 10) z),'[]'::jsonb);
 end if;
 if op='confirm' then
  select * into i from bt_notify.private_intents where id=(p->>'id')::uuid for update;
  if not found then return '{"error":"EXPIRED"}'::jsonb; end if;
  select * into r from public.beditour_reservations where id=i.booking;
  if i.done is not null then return jsonb_build_object('again',true,'ref',r.reference,'state',r.availability); end if;
  if i.created<now()-interval '10 minutes' then return jsonb_build_object('error','EXPIRED','ref',r.reference); end if;
  begin
   perform beditour_private.manage_core(jsonb_build_object('action',i.action,'id',r.id,'version',i.version,
    'date',coalesce(r.proposed_date,r.excursion_date),'vessel',i.vessel,'late',i.late));
  exception when unique_violation then problem:='OCCUPIED'; when others then problem:=sqlerrm; end;
  update bt_notify.private_intents set done=now(),result=coalesce(problem,'ok') where id=i.id;
  if problem is not null then return jsonb_build_object('error',problem,'ref',r.reference); end if;
  select * into r from public.beditour_reservations where id=i.booking;
 else
  select * into r from public.beditour_reservations where reference=p->>'ref' and excursion in ('Lancha privada','Barco privado');
  if not found then return '{"error":"NOT_FOUND"}'::jsonb; end if;
  d:=coalesce(r.proposed_date,r.excursion_date);
  why:=beditour_private.reason(r.excursion,d,rd,r.late and d=r.excursion_date);
  if op='prepare' then
   if act='approve' then
    if r.availability not in ('requested','proposed') then return jsonb_build_object('error','BEDITOUR_STALE','ref',r.reference); end if;
    if why is not null and why<>'cutoff' then return jsonb_build_object('error','BEDITOUR_CLOSED','ref',r.reference); end if;
    u:=regexp_replace(upper(p->>'vessel'),'[ ._-]','','g');
    if u is null or u !~ '^[A-Z0-9]{1,40}$' then return jsonb_build_object('error','BEDITOUR_VESSEL_REQUIRED','ref',r.reference); end if;
    if exists(select from beditour_private.vessels where code=u and tour<>r.excursion) then return jsonb_build_object('error','BEDITOUR_VESSEL_TYPE','ref',r.reference); end if;
    if exists(select from public.beditour_reservations where vessel=u and excursion_date=d and availability in ('approved','secured')) then return jsonb_build_object('error','OCCUPIED','ref',r.reference); end if;
   elsif act='reject' then
    if r.availability not in ('requested','proposed','approved') then return jsonb_build_object('error','BEDITOUR_STALE','ref',r.reference); end if;
   else return '{"error":"INVALID"}'::jsonb; end if;
   delete from bt_notify.private_intents where booking=r.id and done is null;
   insert into bt_notify.private_intents(booking,action,vessel,late,version) values(r.id,act,u,coalesce(why='cutoff',false) and act='approve',r.updated_at) returning * into i;
  elsif op<>'read' then return '{"error":"INVALID"}'::jsonb; end if;
 end if;
 return jsonb_strip_nulls(jsonb_build_object('intent',i.id,'action',i.action,'late',i.late,'ref',r.reference,'tour',r.excursion,
  'date',coalesce(r.proposed_date,r.excursion_date),'asked',r.excursion_date,'customer',r.customer_name,'phone',r.whatsapp,'consent',r.whatsapp_opt_in_at is not null,
  'lang',r.notice_lang,'people',r.passenger_count,'pickup',r.pickup,'total',r.total_usd,'deposit',r.total_usd*2/5,'state',r.availability,'vessel',coalesce(i.vessel,r.vessel),
  'closed',why,'policy',r.policy_accepted_at is not null,'link',case when r.availability='approved' then r.paypal_link end,
  'vessels',case when op='read' then (select jsonb_agg(jsonb_build_object('code',v.code,'busy',exists(select from public.beditour_reservations b where b.vessel=v.code and b.excursion_date=d and b.availability in ('approved','secured'))) order by v.code)
    from beditour_private.vessels v where v.tour=r.excursion) end));
end $f$;
revoke all on function public.bt_notify_private(jsonb) from public, anon, authenticated;
grant execute on function public.bt_notify_private(jsonb) to service_role;

-- El aviso al cliente necesita su idioma.
do $do$
declare src text:=pg_get_functiondef('public.beditour_notice_take(uuid)'::regprocedure); neu text;
begin
 neu:=replace(src,'jsonb_build_object(''event'',ev,','jsonb_build_object(''event'',ev,''lang'',coalesce(r.notice_lang,''es''),''customer'',r.customer_name,');
 if neu=src then raise exception 'definición inesperada'; end if;
 execute neu;
end $do$;
