-- Reclamaciones y contracargos de PayPal: se leen con el Cron existente y se avisa por Telegram con las pruebas.
create table bt_notify.disputes(
 id text primary key check(length(id)<=60), booking uuid references public.beditour_reservations(id) on delete set null,
 status text, stage text, updated text, data jsonb, told text, first_seen timestamptz not null default now(), seen timestamptz not null default now());
alter table bt_notify.disputes enable row level security;
revoke all on bt_notify.disputes from public,anon,authenticated;

create function public.bt_notify_dispute(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare d bt_notify.disputes; b uuid; mark text; was text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'op'='known' then return jsonb_build_object('known',(select coalesce(jsonb_object_agg(id,updated),'{}') from bt_notify.disputes where told is not null),
  'warned',exists(select from bt_notify.calls where kind='disputes' and result->>'warned'='true' and made>now()-interval '3 days'));
 elsif p->>'op'='release' then update bt_notify.disputes set told=null where id=p->>'id';return 'true'::jsonb;
 elsif p->>'op'='save' then
  select r.id into b from public.beditour_reservations r left join public.beditour_balances s on s.booking=r.id
   where r.paypal_capture_id=any(array(select jsonb_array_elements_text(p->'captures'))) or s.paypal_capture_id=any(array(select jsonb_array_elements_text(p->'captures'))) or r.reference=any(array(select jsonb_array_elements_text(p->'refs'))) limit 1;
  mark:=concat_ws('/',p->>'status',p->>'stage');
  insert into bt_notify.disputes(id) values(p->>'id') on conflict do nothing;
  select * into d from bt_notify.disputes where id=p->>'id' for update;was:=d.told;
  update bt_notify.disputes set booking=coalesce(b,booking),status=p->>'status',stage=p->>'stage',updated=p->>'updated',data=p->'data',told=mark,seen=now() where id=d.id returning * into d;
  return jsonb_build_object('news',case when was is null then 'new' when was<>mark then 'change' end,'reference',(select reference from public.beditour_reservations where id=d.booking));
 end if;
 return null;
end $f$;
revoke all on function public.bt_notify_dispute(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_dispute(jsonb) to service_role;

do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''disputes''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 if not exists(select from bt_notify.calls where kind='disputes' and made>now()-interval '30 minutes') then perform bt_notify.wake('disputes');end if;$x$);
end $migration$;
