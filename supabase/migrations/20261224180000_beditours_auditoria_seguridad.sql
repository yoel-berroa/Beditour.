-- Auditoría de seguridad suave cada lunes, por el coordinador existente (sin claves en el cron).
do $$
declare d text:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 a text:='then perform bt_notify.wake(''maps'');end if;';
 b text:='then perform bt_notify.wake(''maps'');end if;
 if extract(isodow from now() at time zone ''America/Santo_Domingo'')=1 and extract(hour from now() at time zone ''America/Santo_Domingo'') between 9 and 20
  and not exists(select from bt_notify.calls where kind=''security'' and date_trunc(''week'',made at time zone ''America/Santo_Domingo'')=date_trunc(''week'',now() at time zone ''America/Santo_Domingo'') and (result->>''sent''=''true'' or made>now()-interval ''3 hours'')) then perform bt_notify.wake(''security'');end if;';
begin
 if position(a in d)=0 or position('''security''' in d)>0 then raise exception 'recover distinta de la esperada';end if;
 execute replace(d,a,b);
end $$;
