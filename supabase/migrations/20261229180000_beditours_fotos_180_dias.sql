-- Las fotos de asistencia duran lo mismo que el plazo de PayPal para reclamar: 180 días (orden del propietario, 29-dic-2026).
-- Si una reserva de la foto tiene una reclamación abierta, o cerrada hace menos de 30 días, la foto se conserva.
do $m$ declare d text;n text;begin
 d:=pg_get_functiondef('public.beditour_trip_photo(jsonb)'::regprocedure);
 n:=replace(d,'from bt_notify.trip_photos where purged is null and taken<now()-interval ''210 days'' order by taken limit 100','from bt_notify.trip_photos f where f.purged is null and f.day<hoy-180
   and not exists(select from bt_notify.trip_photo_bookings b join bt_notify.disputes q on q.booking=b.booking where b.photo=f.id and (q.status is distinct from ''RESOLVED'' or q.seen>now()-interval ''30 days'')) order by f.taken limit 100');
 if n=d then raise exception 'plazo';end if;execute n;
end $m$;
