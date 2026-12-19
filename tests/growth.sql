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
select 'OK' verified, count(*) test_sessions from bt_growth.sessions where sid=current_setting('test.sid')::uuid;
rollback;
