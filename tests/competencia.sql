-- Ejecutar completo: todo se revierte. Mide, aprende y no repite avisos.
begin;
do $$ declare x jsonb; begin
 insert into bt_growth.rival_gaps(code,kind,change,query,topic,page,action,why,state,done) values('qa-uno','ficha','titulo','qa','samana','/samana','Prueba interna','Prueba interna','hecha',now());
 if (select before->>'page' from bt_growth.rival_gaps where code='qa-uno')<>'/samana' then raise exception 'baseline';end if;
 if bt_growth.rival_measure()<>0 then raise exception 'pronto';end if;
 update bt_growth.rival_gaps set done=now()-interval '95 days',before='{"impressions":2,"site":45}' where code='qa-uno';
 if bt_growth.rival_measure()<>1 then raise exception 'cuenta';end if;
 if (select verdict from bt_growth.rival_gaps where code='qa-uno') is null then raise exception 'medida';end if;
 if (select count(*) from bt_growth.rival_lessons where change='titulo')<>1 or not exists(select from bt_growth.rival_queue) then raise exception 'vistas';end if;
 begin perform bt_growth.rival_report('Sin resultados de hoy');raise exception 'guardia';exception when sqlstate '22023' then null;end;
 insert into bt_growth.rivals(query,lang,topic,rank,domain,kind,url,title) values('qa','es','samana',1,'example.com','otro','https://example.com/a','QA') on conflict do nothing;
 insert into bt_growth.rival_reports(day,summary) values((now() at time zone 'America/Santo_Domingo')::date,'Resumen de prueba') on conflict(day) do update set sent=null,made=now();
 x:=public.bt_notify_rivals('{"op":"due"}');if x->>'day' is null or jsonb_array_length(x->'learned')<1 then raise exception 'due %',x;end if;
 perform public.bt_notify_rivals(jsonb_build_object('op','sent','day',x->>'day'));
 if public.bt_notify_rivals('{"op":"due"}') is not null then raise exception 'duplicado';end if;
 if has_function_privilege('anon','public.bt_notify_rivals(jsonb)','execute') or has_table_privilege('anon','bt_growth.rivals','select') then raise exception 'permisos';end if;
end $$;
rollback;
