-- El chofer cobra el efectivo en la recogida: el texto lleva el monto, o indica que no debe cobrar.
do $$
declare d text:=pg_get_functiondef('public.bt_notify_driver(jsonb)'::regprocedure);
 a text:='   ''Observaciones: ''||left(n,300),';
 b text:='   case when r.reservation_status=''cancelled'' or r.availability=''rejected'' then null
    when r.payment_status=''paid'' then ''PAGO: ya está pagado. No cobrar nada.''
    when r.availability is not null then ''PAGO: no cobrar en la recogida.''
    when r.payment_method in (''cash'',''pickup'') then ''COBRAR EN EFECTIVO: US$''||to_char(r.total_usd,''FM999,999,990'')
    else ''PAGO: pendiente en línea. No cobrar sin confirmar con Beditours.'' end,
';
begin
 if position(a in d)=0 or position('COBRAR EN EFECTIVO' in d)>0 then raise exception 'bt_notify_driver distinta de la esperada';end if;
 execute replace(d,a,b||a);
end $$;
