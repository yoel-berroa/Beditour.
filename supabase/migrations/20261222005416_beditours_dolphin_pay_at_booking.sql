-- Delfines: el cliente puede pagar al reservar; el turno se confirma o se propone otro después.
-- Las reservas en efectivo no cambian. Los reembolsos se hacen a mano desde PayPal.
alter table public.beditour_reservations drop constraint dolphin_state;
alter table public.beditour_reservations add constraint dolphin_state check (
case when excursion='Delfines en Punta Cana' then (
 dolphin is not null and origin in ('Punta Cana','Bayahibe') and tracking_key is not null and not late and late_token is null
 and adults=0 and children=0 and infants=0 and adult_rate_usd=0 and child_rate_usd=0 and group_size between 1 and 1000
 and extra_usd>0 and payment_method in ('online','cash') and (dolphin_fee is null or paypal_state='paid') and
 case dolphin->>'state'
  when 'confirmed' then reservation_status in ('confirmed','completed') and (payment_method='online')=(paypal_link is not null)
   and (payment_method='cash' or payment_status='pending' or paypal_state is not distinct from 'paid')
  else dolphin->>'state' in ('requested','proposed','rejected')
   and reservation_status=case when dolphin->>'state'='rejected' then 'cancelled' else 'pending' end
   and case payment_method
    when 'cash' then paypal_link is null and paypal_state is null and payment_status='pending' and dolphin_fee is null
    else (paypal_state is null or paypal_link is not null) and (payment_status='pending' or paypal_state is not distinct from 'paid') end
 end) is true
else dolphin is null and dolphin_fee is null end);

create or replace function public.beditour_payable(p_link uuid)
 returns boolean language sql set search_path to '' as $function$
 select exists(select from public.beditour_reservations r where paypal_link=p_link and payment_method='online'
  and payment_status='pending' and paypal_received_usd is null and
  case when dolphin is null then
    (availability is null and reservation_status='confirmed') or (availability='approved' and reservation_status='pending')
  else
    ((dolphin->>'state'='requested' and reservation_status='pending') or (dolphin->>'state'='confirmed' and reservation_status='confirmed'))
    and excursion_date+(dolphin#>>array['route','slots',coalesce(dolphin->>'final',dolphin->>'requested'),'0'])::time>clock_timestamp() at time zone 'America/Santo_Domingo'
  end
  and beditour_private.reason(excursion,excursion_date,clock_timestamp() at time zone 'America/Santo_Domingo',late or dolphin is not null) is null)
$function$;

do $do$
declare def text; fn record;
begin
 for fn in select * from (values
  ('beditour_private.dolphin_guard()',
   $a$new.reservation_status:='pending';new.tracking_key:=gen_random_uuid();$a$,
   $b$new.reservation_status:='pending';new.tracking_key:=gen_random_uuid();
  if new.payment_method='online' then new.paypal_link:=gen_random_uuid();end if;$b$),
  ('beditour_private.dolphin_guard()',
   $a$d#>>array['route','slots',d->>'final','0']$a$,
   $b$d#>>array['route','slots',coalesce(d->>'final',d->>'requested'),'0']$b$),
  ('beditour_private.dolphin_action(jsonb)',
   $a$paypal_link=case when t='confirmed' and payment_method='online' then gen_random_uuid() end where$a$,
   $b$paypal_link=case when payment_method='online' then coalesce(paypal_link,case when t<>'rejected' then gen_random_uuid() end) end where$b$),
  ('beditour_private.dolphin_action(jsonb)',
   $a$case when d->>'state'='confirmed' and public.beditour_payable$a$,
   $b$case when d->>'state' in ('requested','confirmed') and public.beditour_payable$b$),
  ('beditour_private.dolphin_action(jsonb)',
   $a$'details',d,'date',r.excursion_date);$a$,
   $b$'details',d,'date',r.excursion_date,'paid',r.payment_status='paid');$b$),
  ('bt_notify.dolphin_event()',
   $a$if s is not null and new.payment_status='pending' then$a$,
   $b$if s is not null and (new.payment_status='pending' or (tg_op='UPDATE' and new.dolphin is distinct from old.dolphin)) then$b$)
 ) x(name,old,new)
 loop
  def:=pg_get_functiondef(fn.name::regprocedure);
  if position(fn.old in def)=0 then raise exception 'PATTERN_NOT_FOUND %',fn.name;end if;
  execute replace(def,fn.old,fn.new);
 end loop;
end $do$;
