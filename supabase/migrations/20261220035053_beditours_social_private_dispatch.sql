CREATE OR REPLACE FUNCTION bt_social.test_dispatch()
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare slot_at timestamptz:=clock_timestamp(); t uuid:=gen_random_uuid();
begin
 if not pg_try_advisory_xact_lock(19261227) then return 'busy';end if;
 if (select paused from bt_social.config) then return 'paused';end if;
 if pg_database_size(current_database())>400000000 then return 'storage_limit';end if;
 update bt_social.runs set state='error',ticket=null,finished=now(),result=jsonb_build_object('error','timeout') where state in ('queued','running') and started<now()-interval '5 minutes';
 if exists(select from bt_social.runs where state in ('queued','running'))  then return 'skip';end if;
 insert into bt_social.runs(slot,ticket,state) values(slot_at,t,'queued');
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/social-cycle',headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY'),body:=jsonb_build_object('ticket',t,'qa',true),timeout_milliseconds:=110000);
 return 'queued';
 exception when others then return 'error';
end $function$;


revoke all on function bt_social.test_dispatch() from public,anon,authenticated;