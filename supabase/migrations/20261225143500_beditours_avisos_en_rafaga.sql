-- Avisos en ráfaga: hasta 10 de Telegram seguidos y después uno cada 1,1 s. Los correos, hasta 5 seguidos y 5 por segundo (Resend admite 10).
alter table bt_notify.config add column if not exists next_mail timestamptz;
do $m$
declare d text:=pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure); n text;
begin
 n:=replace(d,$a$if lane='telegram' and c.next_tg>clock_timestamp() then return null;end if;$a$,
  $a$if lane='telegram' and c.next_tg>clock_timestamp()+interval '9.9 seconds' or lane<>'telegram' and c.next_mail>clock_timestamp()+interval '0.8 seconds' then return null;end if;$a$);
 if n=d then raise exception 'claim: control de ritmo';end if;d:=n;
 n:=replace(d,$a$set next_tg=clock_timestamp()+interval '1.1 seconds'$a$,$a$set next_tg=greatest(next_tg,clock_timestamp())+interval '1.1 seconds'$a$);
 if n=d then raise exception 'claim: telegram';end if;d:=n;
 n:=replace(d,$a$set daily=daily+1,monthly=monthly+1 where id$a$,$a$set daily=daily+1,monthly=monthly+1,next_mail=greatest(next_mail,clock_timestamp())+interval '0.2 seconds' where id$a$);
 if n=d then raise exception 'claim: correo';end if;
 execute n;
end $m$;
