-- Delfines: ir al parque por su cuenta (orden del propietario, 28-dic-2026). Mismo precio, cualquier día y hora, sin suplemento de Bayahibe.
-- Es una «ruta» más: la hora de cada turno es la de llegada recomendada, 1 hora antes del programa.
insert into beditour_private.dolphin_routes(hotel,route) values('Dolphin Explorer (va por su cuenta)','{"own":true,"zone":"Va por su cuenta","meeting":"Cabeza de Toro, Punta Cana","slots":{"1":["08:30"],"3":["10:30"],"5":["13:45"]},"starts":{"1":"09:30","3":"11:30","5":"14:45"}}')
on conflict(hotel) do update set route=excluded.route;
do $patch$
declare x record; d text; n text; f constant text:=' and not exists(select from public.beditour_reservations b where b.id=o.id and b.dolphin#>>''{route,own}''=''true'')';
begin
 for x in select * from (values
  -- El chofer no recoge a quien va por su cuenta: no sale en su lista y el texto lo dice.
  ('public.bt_notify_driver_list()','o.stage=''confirmed'' order by','o.stage=''confirmed'''||f||' order by'),
  ('public.bt_notify_driver_list()','from bt_notify.orders where excursion_date>=today and stage=''confirmed'')','from bt_notify.orders o where excursion_date>=today and stage=''confirmed'''||f||')'),
  ('public.bt_notify_driver_list()','from bt_notify.orders where excursion_date>=today and stage=''pending'')','from bt_notify.orders o where excursion_date>=today and stage=''pending'''||f||')'),
  ('public.bt_notify_driver(jsonb)',' if c.pickup_time is not null and c.pickup_spot is null',' if r.dolphin#>>''{route,own}''=''true'' then warn:=warn||''El cliente va al parque por su cuenta: no hay que recogerlo.''::text;end if;'||chr(10)||' if c.pickup_time is not null and c.pickup_spot is null'),
  ('public.bt_notify_driver(jsonb)','''Hora de recogida: ''||coalesce(','''Hora de recogida: ''||case when r.dolphin#>>''{route,own}''=''true'' then ''NO HAY RECOGIDA, llega por su cuenta a las '' else '''' end||coalesce(')
 ) v(f,a,b) loop
  d:=pg_get_functiondef(x.f::regprocedure);n:=replace(d,x.a,x.b);
  if n=d or (length(n)-length(d))<>length(x.b)-length(x.a) then raise exception 'coincidencias: % %',x.f,x.a;end if;
  execute n;
 end loop;
end $patch$;
