-- El bot muestra el correo cuando el cliente no usa WhatsApp.
do $do$
declare s text:=pg_get_functiondef('public.bt_notify_private(jsonb)'::regprocedure); a text:='''phone'',r.whatsapp,';
begin
 if position(a in s)=0 then raise exception 'definición inesperada'; end if;
 execute replace(s,a,a||'''email'',r.email,');
end $do$;
