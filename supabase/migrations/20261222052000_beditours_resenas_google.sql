-- Pregunta al propietario, al día siguiente de cada excursión, si desea pedir una reseña. Sin cron nuevo.
create table if not exists bt_notify.reviews(
 booking uuid primary key references public.beditour_reservations(id) on delete cascade,
 asked timestamptz not null default now(),
 choice text check(choice in ('mail','wa','no')),
 answered timestamptz
);
alter table bt_notify.reviews enable row level security;
revoke all on bt_notify.reviews from public,anon,authenticated;

create or replace function bt_notify.review_due() returns setof public.beditour_reservations language sql stable set search_path='' as $$
 select r.* from public.beditour_reservations r
 where r.excursion_date between greatest(date '2026-12-22',(now() at time zone 'America/Santo_Domingo')::date-3) and (now() at time zone 'America/Santo_Domingo')::date-1
  and r.reservation_status<>'cancelled'
  and (r.excursion not in ('Delfines en Punta Cana','Lancha privada','Barco privado') or r.reservation_status in ('confirmed','completed'))
  and r.customer_name<>'Prueba Controlada'
  and not exists(select from bt_notify.reviews v where v.booking=r.id)
 order by r.excursion_date,r.created_at
$$;

create or replace function public.bt_notify_review(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.beditour_reservations; op text:=p->>'op';
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if op='next' then
  select * into r from bt_notify.review_due() limit 1;
  if not found then return null;end if;
  insert into bt_notify.reviews(booking) values(r.id) on conflict do nothing;
  if not found then return null;end if;
 else
  select * into r from public.beditour_reservations where reference=p->>'ref';
  if not found then return null;end if;
  if op='release' then delete from bt_notify.reviews where booking=r.id and choice is null;return 'true'::jsonb;
  elsif op='choose' then
   update bt_notify.reviews set choice=p->>'choice',answered=now() where booking=r.id and choice is null;
   if not found then return null;end if;
  elsif op='undo' then update bt_notify.reviews set choice=null,answered=null where booking=r.id;return 'true'::jsonb;
  else return null;end if;
 end if;
 return jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'email',r.email,'phone',r.whatsapp,'lang',r.notice_lang,'consent',r.whatsapp_opt_in_at is not null);
end $$;
revoke all on function public.bt_notify_review(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_review(jsonb) to service_role;
revoke all on function bt_notify.review_due() from public,anon,authenticated;

-- La recuperación por minuto despierta el envío entre las 10:00 y las 20:00 (RD).
do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 if extract(hour from now() at time zone 'America/Santo_Domingo') between 10 and 19
  and exists(select from bt_notify.review_due())
  and not exists(select from bt_notify.calls where kind='reviews' and made>now()-interval '30 minutes') then perform bt_notify.wake('reviews');end if;$x$);
end $migration$;
