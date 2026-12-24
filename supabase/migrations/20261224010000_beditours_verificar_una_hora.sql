-- El cliente tiene 1 hora desde que se retiene el pago, sin importar la recogida, para decidir antes de contratar el transporte.
drop trigger bt_pickup_changed on bt_notify.contact;
drop function bt_notify.pickup_changed();
do $do$
declare s text:=pg_get_functiondef('public.beditour_payer(jsonb)'::regprocedure); a text:='least(now()+interval ''48 hours'',greatest(now()+interval ''30 minutes'',bt_notify.pickup_at(r)-interval ''1 hour''))'; b text:='x.id<>c.id and x.decision=''no'')';
begin
 if position(a in s)=0 or position(b in s)=0 then raise exception 'beditour_payer changed; inspect before modifying';end if;
 -- Un plazo vencido no cuenta como rechazo: puede volver a intentarlo.
 s:=replace(replace(s,a,'now()+interval ''1 hour'''),b,'x.id<>c.id and x.decision=''no'' and not x.expired)');
 execute replace(s,'-- Plazo: 1 hora antes de la recogida y como máximo 48 horas, porque PayPal garantiza la retención 3 días.','-- Plazo: 1 hora desde que se retiene el pago.');
 -- Recordatorio al titular 15 minutos después de la respuesta del cliente.
 s:=pg_get_functiondef('bt_notify.identity_expire()'::regprocedure);a:='photo_at is not null and deadline<now()+interval ''30 minutes'' and photo_at<now()-interval ''15 minutes''';
 if position(a in s)=0 then raise exception 'identity_expire changed; inspect before modifying';end if;
 execute replace(s,a,'photo_at<now()-interval ''15 minutes''');
end $do$;
drop function bt_notify.pickup_at(public.beditour_reservations);
