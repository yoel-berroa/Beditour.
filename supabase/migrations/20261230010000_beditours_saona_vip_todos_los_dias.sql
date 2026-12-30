-- Orden del propietario, 29-dic-2026: Saona VIP 4 playas sale todos los días (antes lunes, miércoles y viernes). 25-dic y 1-ene siguen cerrados.
do $m$ declare d text;n text; begin
 d:=pg_get_functiondef((select p.oid from pg_proc p join pg_namespace s on s.oid=p.pronamespace where s.nspname='beditour_private' and p.proname='reason'));
 n:=replace(d,E'\n    or (t=''Saona Vip 4 playas'' and extract(isodow from d) not in (1,3,5)) or (t=''Samaná''',E'\n    or (t=''Samaná''');if n=d then raise exception 'reason';end if;execute n;
 d:=pg_get_functiondef((select p.oid from pg_proc p join pg_namespace s on s.oid=p.pronamespace where s.nspname='beditour_private' and p.proname='enforce_tour_calendar'));
 n:=replace(d,' or (new.excursion=''Saona Vip 4 playas'' and dow_iso not in (1,3,5))','');if n=d then raise exception 'calendario';end if;execute n;
end $m$;
