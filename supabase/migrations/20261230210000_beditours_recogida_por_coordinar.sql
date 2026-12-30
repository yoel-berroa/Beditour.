-- Recogida por coordinar: quien se hospeda en otro lugar reserva sin pagar; el titular fija precio y hora del traslado.
alter table public.beditour_reservations
  add column transfer_state text check (transfer_state in ('pending','set')),
  add column transfer_usd integer not null default 0 check (transfer_usd between 0 and 2000),
  add column transfer_time text check (char_length(transfer_time) <= 20);

-- No aplica a privadas, delfines ni jet ski, que tienen su propio proceso.
alter table public.beditour_reservations add constraint beditour_transfer check (
  case transfer_state
    when 'pending' then transfer_usd = 0 and transfer_time is null and transport is not distinct from 'pickup' and origin = 'Punta Cana'
      and reservation_status in ('pending','cancelled') and paypal_link is null and payment_status = 'pending'
      and availability is null and dolphin is null and jetski_shift is null
    when 'set' then transfer_time is not null and availability is null and dolphin is null and jetski_shift is null
    else transfer_usd = 0 and transfer_time is null
  end);

-- El precio de la excursión se sigue comprobando igual, aparte del traslado.
do $$
declare def text;
begin
  select pg_get_constraintdef(oid) into strict def from pg_constraint
   where conrelid = 'public.beditour_reservations'::regclass and conname = 'beditour_pricing';
  def := regexp_replace(def, '\mextra_usd\M', '(extra_usd - transfer_usd)', 'g');
  alter table public.beditour_reservations drop constraint beditour_pricing;
  execute 'alter table public.beditour_reservations add constraint beditour_pricing ' || def;

  def := pg_get_functiondef('beditour_private.park_guard()'::regprocedure);
  if position('new.origin,new.extra_usd)' in def) = 0 or position('new.extra_usd is distinct from new.group_size' in def) = 0 then
    raise exception 'park_guard cambió';
  end if;
  def := replace(def, 'new.origin,new.extra_usd)', 'new.origin,new.extra_usd,new.transfer_usd)');
  def := replace(def, 'old.origin,old.extra_usd)', 'old.origin,old.extra_usd,old.transfer_usd)');
  def := replace(def, 'new.extra_usd is distinct from new.group_size', '(new.extra_usd-new.transfer_usd) is distinct from new.group_size');
  execute def;

  def := pg_get_functiondef('beditour_private.booking_guard()'::regprocedure);
  if position('else new.reservation_status:=''confirmed''; new.instant:=false; end if;' in def) = 0 then raise exception 'booking_guard cambió'; end if;
  def := replace(def, 'else new.reservation_status:=''confirmed''; new.instant:=false; end if;',
    'else new.reservation_status:=case when new.transfer_state=''pending'' then ''pending'' else ''confirmed'' end; new.instant:=false; end if;
   if new.transfer_state=''set'' then raise exception ''BEDITOUR_INVALID_INITIAL_STATE''; end if;');
  execute def;

  -- El cobro en efectivo no se puede marcar antes de fijar el traslado.
  def := pg_get_functiondef('public.bt_notify_cash(jsonb)'::regprocedure);
  if position('when r.availability is not null then ''private''' in def) = 0 then raise exception 'bt_notify_cash cambió'; end if;
  def := replace(def, 'when r.availability is not null then ''private''', 'when r.availability is not null then ''private'' when r.transfer_state=''pending'' then ''transfer''');
  execute def;

  -- Los avisos saben que la recogida está por coordinar.
  def := pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure);
  if position(') where id=j.id returning * into j;' in def) = 0 then raise exception 'bt_notify_claim cambió'; end if;
  def := replace(def, ') where id=j.id returning * into j;',
    '||(select jsonb_strip_nulls(jsonb_build_object(''transfer'',r.transfer_state)) from public.beditour_reservations r where r.id=j.booking)) where id=j.id returning * into j;');
  execute def;
end $$;

create function public.bt_notify_transfer(p jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare r public.beditour_reservations; fee integer; at text; today date := (clock_timestamp() at time zone 'America/Santo_Domingo')::date; done boolean := false;
begin
  if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode = '42501'; end if;
  if p->>'op' = 'list' then
    return coalesce((select jsonb_agg(jsonb_build_object('ref', reference, 'customer', customer_name, 'tour', excursion, 'date', excursion_date, 'state', transfer_state)
      order by excursion_date, created_at) from public.beditour_reservations
      where transfer_state is not null and reservation_status <> 'cancelled' and excursion_date >= today), '[]'::jsonb);
  end if;
  select * into r from public.beditour_reservations where reference = p->>'ref' and transfer_state is not null for update;
  if not found then return null; end if;
  if p->>'op' = 'set' and r.transfer_state = 'pending' and r.reservation_status = 'pending' and r.excursion_date >= today then
    fee := (p->>'usd')::integer; at := p->>'time';
    if fee is null or at is null or at !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'INVALID_TRANSFER'; end if;
    update public.beditour_reservations set extra_usd = extra_usd + fee, transfer_usd = fee, transfer_time = at, transfer_state = 'set',
      reservation_status = 'confirmed', paypal_link = case when payment_method = 'online' then gen_random_uuid() end
      where id = r.id returning * into r;
    insert into bt_notify.contact(booking, pickup_time) values (r.id, at::time) on conflict (booking) do update set pickup_time = excluded.pickup_time;
    done := true;
  end if;
  return jsonb_build_object('ref', r.reference, 'customer', r.customer_name, 'tour', r.excursion, 'date', r.excursion_date, 'people', r.passenger_count,
    'hotel', r.pickup, 'phone', r.whatsapp, 'email', r.email, 'consent', r.whatsapp_opt_in_at is not null, 'lang', r.notice_lang,
    'method', r.payment_method, 'total', r.total_usd, 'fee', r.transfer_usd, 'time', r.transfer_time, 'state', r.transfer_state,
    'status', r.reservation_status, 'link', r.paypal_link, 'done', done);
end $$;
revoke all on function public.bt_notify_transfer(jsonb) from public, anon, authenticated;
grant execute on function public.bt_notify_transfer(jsonb) to service_role;
