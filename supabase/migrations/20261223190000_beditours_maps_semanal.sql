-- Publicación semanal para Google Maps por Telegram: lunes desde las 9:00 (RD), con el Cron existente.
do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''maps''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 if extract(hour from now() at time zone 'America/Santo_Domingo') between 9 and 20
  and not exists(select from bt_notify.calls where kind='maps' and date_trunc('week',made at time zone 'America/Santo_Domingo')=date_trunc('week',now() at time zone 'America/Santo_Domingo') and (result->>'sent'='true' or made>now()-interval '3 hours')) then perform bt_notify.wake('maps');end if;$x$);
end $migration$;
