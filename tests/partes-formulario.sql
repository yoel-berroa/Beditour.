-- Ejecutar en una base desechable con bt_growth.hits y bt_notify_funnel.
do $$ declare d date:=(now() at time zone 'America/Santo_Domingo')::date; r jsonb; begin
 set local role anon;
 perform public.beditour_form_step('{"page":"/buggy","from":0,"to":2,"person":true}');
 perform public.beditour_form_step('{"page":"/buggy","from":2,"to":4,"person":true}');
 perform public.beditour_form_step('{"page":"/buggy","from":0,"to":1,"person":false}');
 -- Rechazados: dato extra, página desconocida, retroceso, tipos raros y vacíos.
 perform public.beditour_form_step(x::jsonb) from unnest(array['{"page":"/buggy","from":0,"to":1,"person":true,"name":"Ana"}','{"page":"/x","from":0,"to":1,"person":true}','{"page":"/buggy","from":3,"to":1,"person":true}','{"page":"/buggy","from":0,"to":9,"person":true}','{"page":"/buggy","from":0,"to":1}','{"page":"/buggy","person":true}','[]','null','{"page":"/buggy","from":0,"to":1,"person":"Ana"}']) x;
 begin perform 1 from bt_growth.form_steps;raise exception 'anon reads';exception when insufficient_privilege then null;end;
 reset role;
 assert (select string_agg(part||':'||person||':'||n,' ' order by person,part) from bt_growth.form_steps)='1:false:1 1:true:1 2:true:1 3:true:1 4:true:1';
 update bt_growth.form_steps set day=greatest(d,'2026-12-24');
 insert into bt_growth.hits(day,page,channel,lang,mobile,starts,people_starts,loose_starts) values('2026-12-23','/buggy','direct','es',true,1,0,1),('2026-12-24','/buggy','direct','es',true,2,1,1);
 r:=public.bt_notify_funnel(7,-0);
 raise notice '%',r;
end $$;
