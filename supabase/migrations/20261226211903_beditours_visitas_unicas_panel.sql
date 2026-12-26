-- El panel muestra también las visitas únicas (people).
do $$ declare d text:=pg_get_functiondef('bt_control.visits(integer,date)'::regprocedure);
 a text:='''total'',(select jsonb_build_object(''visits'',coalesce(sum(visits),0),'; b text:=a||'''people'',coalesce(sum(people_visits),0),';
begin if position(a in d)=0 or position('people_visits' in d)>0 then raise exception 'visits distinta de la esperada';end if; execute replace(d,a,b); end $$;
