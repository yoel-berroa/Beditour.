-- «Reservas y clics» del bot cuenta a todos: añade el recuento anónimo diario al resumen que ya recibe.
create or replace function public.beditour_control_bot(p_days integer default 30) returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 return bt_control.overview(p_days,null)||jsonb_build_object('visits',bt_control.visits(p_days,null));
end $f$;
