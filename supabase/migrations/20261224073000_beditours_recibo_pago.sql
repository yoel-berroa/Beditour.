-- Recibo al cliente, copia por correo para el propietario (prueba) y aviso en Telegram al completarse un pago. Efectivo: lo confirma el propietario en Telegram.
create function bt_notify.receipt_job(b uuid,channels text[]) returns void language plpgsql security definer set search_path to '' as $f$
begin
 insert into bt_notify.jobs(booking,channel,revision,payload)
 select r.id,c,400,jsonb_build_object('kind','receipt','reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'pickup',r.pickup,'people',coalesce(r.group_size,r.passenger_count),'phone',r.whatsapp,'email',r.email,
  'lang',r.notice_lang,'consent',r.whatsapp_opt_in_at is not null,'total',r.total_usd,'amount',case when r.paypal_state='paid' then r.paypal_received_usd else r.total_usd end,
  'method',case when r.paypal_state='paid' then case when r.paypal_checkout_method='card' then 'card' else 'paypal' end when r.payment_method='card' then 'card' else 'cash' end,
  'part',case when r.availability is not null then 'deposit' end,'capture',r.paypal_capture_id,'at',coalesce(r.paypal_received_at,now()))
 from public.beditour_reservations r,unnest(channels) c where r.id=b and (c<>'client' or r.email like '%_@_%') on conflict do nothing;
 begin perform bt_notify.wake('drain');exception when others then null;end;
end $f$;
revoke all on function bt_notify.receipt_job(uuid,text[]) from public,anon,authenticated;

-- Un fallo del recibo nunca impide registrar el pago. Delfines y privadas ya tienen sus propios avisos de pago.
create function bt_notify.paid_receipt() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
 begin perform bt_notify.receipt_job(new.id,array['client','admin','telegram']);exception when others then raise warning 'receipt: %',sqlerrm;end;
 return new;
end $f$;
revoke all on function bt_notify.paid_receipt() from public,anon,authenticated;
create trigger bt_paid_receipt after update on public.beditour_reservations for each row
 when (new.payment_status='paid' and old.payment_status is distinct from 'paid' and new.dolphin is null and new.availability is null) execute function bt_notify.paid_receipt();

-- Anticipo del 40 % de las privadas: faltaba el recibo del cliente.
do $m$
declare f text:=pg_get_functiondef('bt_notify.private_paid()'::regprocedure); a text:='values(new.id,''telegram'',1) on conflict do nothing;';
begin
 if (length(f)-length(replace(f,a,'')))/length(a)<>1 then raise exception 'private_paid cambió';end if;
 execute replace(f,a,a||E'\n  perform bt_notify.receipt_job(new.id,array[''client'',''admin'']);');
end $m$;

-- Pago del 60 % restante: recibo completo en lugar del correo corto. El aviso al propietario no cambia.
create function bt_notify.receipt_balance(b uuid) returns void language plpgsql security definer set search_path to '' as $f$
begin
 insert into bt_notify.jobs(booking,channel,revision,payload)
 select r.id,c,401,jsonb_build_object('kind','receipt','part','full','reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'pickup',r.pickup,'people',coalesce(r.group_size,r.passenger_count),'phone',r.whatsapp,'email',r.email,
  'lang',r.notice_lang,'consent',r.whatsapp_opt_in_at is not null,'total',r.total_usd,'amount',s.amount,'prior',r.total_usd-s.amount,
  'method',case when s.cash_at is not null then 'cash' when s.paypal_checkout_method='card' then 'card' else 'paypal' end,'capture',case when s.cash_at is null then s.paypal_capture_id end,'at',coalesce(s.cash_at,s.paypal_received_at,now()))
 from public.beditour_reservations r join public.beditour_balances s on s.booking=r.id,unnest(array['client','admin']) c where r.id=b and (c='admin' or r.email like '%_@_%') on conflict do nothing;
 begin perform bt_notify.wake('drain');exception when others then null;end;
end $f$;
revoke all on function bt_notify.receipt_balance(uuid) from public,anon,authenticated;
do $m$
declare f text:=pg_get_functiondef('bt_notify.balance_paid()'::regprocedure);
 a text:='perform bt_notify.balance_job(new.booking,''balance_paid'',case when new.cash_at is null then array[''telegram'',''client''] else array[''client''] end,300);';
begin
 if (length(f)-length(replace(f,a,'')))/length(a)<>1 then raise exception 'balance_paid cambió';end if;
 execute replace(f,a,'if new.cash_at is null then perform bt_notify.balance_job(new.booking,''balance_paid'',array[''telegram''],300);end if;perform bt_notify.receipt_balance(new.booking);');
end $m$;

-- Cobro en efectivo desde Telegram: read enseña lo que falta; confirm lo registra solo si la cantidad no cambió.
create function public.bt_notify_cash(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare r public.beditour_reservations; st text; done boolean:=false;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from public.beditour_reservations where reference=p->>'ref' for update;
 if not found then return null;end if;
 st:=case when r.payment_status='paid' then 'paid' when r.reservation_status='cancelled' then 'cancelled' when r.availability is not null then 'private'
  when r.dolphin is not null and (r.payment_method<>'cash' or r.reservation_status not in ('confirmed','completed')) then 'dolphin'
  when r.paypal_state is not null then 'paypal' else 'due' end;
 if p->>'op'='confirm' and st='due' then
  if (p->>'amount')::int is distinct from r.total_usd then st:='changed';
  else update public.beditour_reservations set payment_status='paid' where id=r.id;st:='paid';done:=true;end if;
 end if;
 return jsonb_build_object('reference',r.reference,'customer',r.customer_name,'tour',r.excursion,'date',r.excursion_date,'people',coalesce(r.group_size,r.passenger_count),'hotel',r.pickup,'total',r.total_usd,'email',coalesce(r.email like '%_@_%',false),'state',st,'done',done);
end $f$;
revoke all on function public.bt_notify_cash(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_cash(jsonb) to service_role;
