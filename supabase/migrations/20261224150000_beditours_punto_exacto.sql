-- Tres formas de indicar la recogida: lobby, entrada principal o un punto de encuentro exacto. En el bot, elegir una quita la otra.
do $$
declare d text;
begin
 d:=pg_get_functiondef('bt_notify.manage(jsonb)'::regprocedure);
 if (length(d)-length(replace(d,'c.meeting:=v;','')))<>length('c.meeting:=v;') or (length(d)-length(replace(d,'c.pickup_spot:=v;','')))<>length('c.pickup_spot:=v;') then raise exception 'manage distinta de la esperada';end if;
 execute replace(replace(d,'c.meeting:=v;','c.meeting:=v;c.pickup_spot:=null;'),'c.pickup_spot:=v;','c.pickup_spot:=v;c.meeting:=null;');
 d:=pg_get_functiondef('public.bt_notify_pickup(jsonb)'::regprocedure);
 if position('''spot'',c.pickup_spot,' in d)=0 or position('''exact''' in d)>0 then raise exception 'pickup distinta de la esperada';end if;
 execute replace(d,'''spot'',c.pickup_spot,','''spot'',c.pickup_spot,''exact'',c.meeting,');
 d:=pg_get_functiondef('public.bt_notify_driver(jsonb)'::regprocedure);
 if position('c.pickup_spot is null and r.dolphin is null then' in d)=0 or position('''spot'',c.pickup_spot,' in d)=0 or position('Falta indicar si es en el lobby o en la entrada principal.' in d)=0 then raise exception 'driver distinta de la esperada';end if;
 d:=replace(d,'c.pickup_spot is null and r.dolphin is null then','c.pickup_spot is null and c.meeting is null and r.dolphin is null then');
 d:=replace(d,'Falta indicar si es en el lobby o en la entrada principal.','Falta indicar el lugar: lobby, entrada principal o un punto exacto.');
 execute replace(d,'''spot'',c.pickup_spot,','''spot'',c.pickup_spot,''exact'',c.meeting,');
end $$;
