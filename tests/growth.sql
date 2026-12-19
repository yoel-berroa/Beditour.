-- Integration smoke test for SQL editor. The transaction is always rolled back.
begin;
set local timezone='America/Santo_Domingo';
update bt_growth.config set enabled=true;
select set_config('test.sid',gen_random_uuid()::text,true);
set local role anon;
do $$ declare ev jsonb:=jsonb_build_object('page','/samana','event','view','session',current_setting('test.sid'),'channel','chatgpt','lang','fr','mobile',true);
begin
 begin perform public.beditour_growth('{"action":"read"}'); raise exception 'anon dashboard'; exception when insufficient_privilege then null;end;
 begin perform public.beditour_growth_claim(gen_random_uuid()); raise exception 'anon claim'; exception when insufficient_privilege then null;end;
 begin perform 1 from bt_growth.sessions; raise exception 'anon read'; exception when insufficient_privilege then null;end;
 perform public.beditour_signal(ev);
 perform public.beditour_signal(ev||'{"event":"submit"}');
 perform public.beditour_signal(ev||'{"event":"registered","ref":"FAKE"}');
 perform public.beditour_signal(ev||'{"event":"vitals","lcp":1700,"inp":110,"cls":0.05}');
 perform public.beditour_signal(ev||'{"page":"/pago"}');
 perform public.beditour_signal(ev||'{"email":"demo@example.invalid"}');
end $$;
reset role;
do $$ begin
 if not exists(select from bt_growth.sessions where sid=current_setting('test.sid')::uuid and events=4) or
 not exists(select from bt_growth.pages where sid=current_setting('test.sid')::uuid and lcp=1700 and stage=3) or
 exists(select from bt_growth.attribution where sid=current_setting('test.sid')::uuid) then raise exception 'collector'; end if;
end $$;
set local role authenticated;
do $$ begin
 begin perform public.beditour_growth('{"action":"pause"}'); raise exception 'access'; exception when insufficient_privilege then null;end;
end $$;
reset role;
select set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
insert into auth.users(id,email,email_confirmed_at) values(auth.uid(),auth.uid()::text||'@example.invalid',now());
insert into beditour_private.admin_emails(email) values(auth.uid()::text||'@example.invalid');
set local role authenticated;
do $$ begin
 if jsonb_array_length(public.beditour_growth('{"action":"read"}')->'metrics'->'windows')<>5 then raise exception 'windows'; end if;
 perform public.beditour_growth('{"action":"pause"}');
 perform public.beditour_growth('{"action":"resume"}');
end $$;
reset role;
select set_config('test.secret',gen_random_uuid()::text,true);
insert into bt_growth.runs(slot,state,attempt,ticket,started) values(now()+interval '1 year','queued',1,current_setting('test.secret')::uuid,now());
set local role service_role;
do $$ declare k uuid:=current_setting('test.secret')::uuid;
begin
 if public.beditour_growth_claim(k) is null or public.beditour_growth_claim(gen_random_uuid()) is not null then raise exception 'ticket'; end if;
 if public.beditour_growth_claim(k) is not null then raise exception 'replay'; end if;
 if not public.beditour_growth_finish(k,'{"state":"ok","tasks":[{"engine":"SEO","code":"test","score":71,"label":"Prueba local"}],"changes":[]}'::jsonb) then raise exception 'finish'; end if;
 if public.beditour_growth_finish(k,'{"state":"ok"}') then raise exception 'duplicate'; end if;
end $$;
reset role;

-- Verify proof of a re-check, an incident reopening and the weekly publication gate.
do $$ declare
 k uuid:=gen_random_uuid(); base text:=repeat('a',40); future timestamptz:=now()+interval '2 years';
 payload jsonb:='{"state":"ok","calls":1,"tasks":[],"changes":[],"issues":[],"verified":["/"],"incomplete":false,"release":"2.1"}';
begin
 if (bt_growth.insights()#>>'{organic,visits}')::int is null then raise exception 'source'; end if;
 if bt_growth.reserve_edit('/guia-samana-o-santo-domingo',base) then raise exception 'gate'; end if;
 insert into bt_growth.tasks(code,label,details,engine,priority) values('tech:/assets/test-only.webp · HTTP 404','qa','{}','SEO',95);
 update bt_growth.tasks set last_seen=now()-interval '1 day' where code like 'tech:/assets/test-only%';
 insert into bt_growth.runs(slot,state,attempt,ticket,started) values(future,'running',1,k,now());
 perform public.beditour_growth_finish(k,payload);
 if not exists(select 1 from bt_growth.tasks where code like 'tech:/assets/test-only%' and state='open') then raise exception 'unverified resolution'; end if;
 k:=gen_random_uuid();
 insert into bt_growth.runs(slot,state,attempt,ticket,started) values(future+interval '1 hour','running',1,k,now());
 update bt_growth.tasks set last_seen=now()-interval '1 day' where code like 'tech:/assets/test-only%';
 perform public.beditour_growth_finish(k,payload||'{"verified":["/assets/test-only.webp"]}'::jsonb);
 if not exists(select 1 from bt_growth.tasks where code like 'tech:/assets/test-only%' and state='resolved') then raise exception 'unresolved'; end if;
 k:=gen_random_uuid();
 insert into bt_growth.runs(slot,state,attempt,ticket,started) values(future+interval '2 hours','running',1,k,now());
 perform public.beditour_growth_finish(k,payload||'{"state":"partial","tasks":[{"engine":"SEO","code":"tech:/assets/test-only.webp · HTTP 404","label":"qa","score":95}]}'::jsonb);
 if not exists(select 1 from bt_growth.tasks where code like 'tech:/assets/test-only%' and state='open') then raise exception 'no reopen'; end if;
 begin
  insert into bt_growth.readings(source,clicks,impressions,period_end) values('google',100,5,current_date);
  raise exception 'bad reading accepted';
 exception when check_violation then null;
 end;
 k:=gen_random_uuid();
 insert into bt_growth.runs(slot,state,attempt,ticket,started) values(future+interval '3 hours','running',1,k,now());
 update bt_growth.log set at=at-interval '10 days' where after_state ? 'commit' or action='Reserva editorial';
 perform public.beditour_growth_finish(k,payload||jsonb_build_object('editorial',jsonb_build_object('quality','review','topic','qa controlled example','page','/guia-samana-o-santo-domingo','source','https://es.godominicanrepublic.com/que-hacer/santuario-de-mamiferos-marinos','draft',repeat('x',160))));
 if bt_growth.reserve_edit('/guia-saona-o-catalina',base) then raise exception 'wrong route'; end if;
 if not bt_growth.reserve_edit('/guia-samana-o-santo-domingo',base) then raise exception 'eligible'; end if;
 if bt_growth.reserve_edit('/guia-samana-o-santo-domingo',base) then raise exception 'duplicate'; end if;
end $$;

select 'OK' verified, count(*) test_sessions from bt_growth.sessions where sid=current_setting('test.sid')::uuid;
rollback;
