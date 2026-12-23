-- /privadas muestra también las aprobadas y las confirmadas que aún no han pasado.
do $do$
declare s text:=pg_get_functiondef('public.bt_notify_private(jsonb)'::regprocedure); a text; b text;
begin
 a:='total_usd total
   from public.beditour_reservations where availability in (''requested'',''proposed'') order by excursion_date limit 10) z';
 b:='total_usd total,vessel
   from public.beditour_reservations where availability in (''requested'',''proposed'') or (availability in (''approved'',''secured'') and excursion_date>=rd::date) order by availability in (''approved'',''secured''),excursion_date limit 30) z';
 if position(a in s)=0 then raise exception 'definición inesperada'; end if;
 execute replace(s,a,b);
end $do$;
