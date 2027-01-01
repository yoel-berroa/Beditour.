-- Pago retenido de una reserva para hoy (propietario, 1/1/2027): 2 horas, pero como máximo hasta 30 minutos antes de la recogida.
-- Jet ski: su hora es la de la actividad en Cañitas; la recogida se calcula 1 h 20 min antes, salvo que ya tenga hora puesta.
update beditour_private.shift_cutoffs set starts=case shift when 1 then time '06:40' else time '10:40' end where tour='Jet ski en Cañitas';

create function bt_notify.verify_until(r public.beditour_reservations,t timestamptz) returns timestamptz
language sql stable security definer set search_path to '' as $$
 select least(bt_notify.verify_until(r.excursion_date,t),case when r.excursion_date=(t at time zone 'America/Santo_Domingo')::date then
  (r.excursion_date+coalesce(
    (select c.pickup_time from bt_notify.contact c where c.booking=r.id),
    (r.dolphin#>>array['route','slots',coalesce(r.dolphin->>'final',r.dolphin->>'requested'),'0'])::time,
    (select s.starts from beditour_private.shift_cutoffs s where s.tour=beditour_private.park(r.excursion) and s.shift=coalesce(r.buggy_shift,r.jetski_shift,r.park_shift)))
   -interval '30 minutes') at time zone 'America/Santo_Domingo' end) $$;
revoke all on function bt_notify.verify_until(public.beditour_reservations,timestamptz) from public,anon,authenticated;

do $do$
declare c record; src text;
begin
 for c in select * from (values
  ('public.beditour_payer(jsonb)'::regprocedure,'bt_notify.verify_until(r.excursion_date,now())','bt_notify.verify_until(r,now())'),
  -- El pago en línea cierra a la misma hora, para que nadie pague sin tiempo de verificar.
  ('beditour_private.closes_at(text,date,integer,text,text,jsonb,boolean)'::regprocedure,'case when paying then c.starts else c.closing end',$a$case when paying then c.starts-interval '30 minutes' else c.closing end$a$)
 ) x(f,old,new) loop
  src:=pg_get_functiondef(c.f);
  if (length(src)-length(replace(src,c.old,'')))/length(c.old)<>1 then raise exception 'La función % no es la esperada',c.f; end if;
  execute replace(src,c.old,c.new);
 end loop;
end $do$;
