-- Daily recovery copies of editorial state and aggregate results. Never copy session or booking IDs.
create table bt_growth.checkpoints (
 day date primary key, created timestamptz not null default clock_timestamp(),
 content jsonb not null
);
alter table bt_growth.checkpoints enable row level security;
revoke all on bt_growth.checkpoints from public,anon,authenticated;
create function bt_growth.checkpoint() returns date language plpgsql security invoker set search_path='' as $$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if exists(select from bt_growth.checkpoints where day=d) then return d; end if;
 delete from bt_growth.checkpoints where day<d-29;
 if pg_database_size(current_database())>=400000000 then return null; end if;
 insert into bt_growth.checkpoints(day,content) values(d,jsonb_build_object(
 'metrics',bt_growth.metrics(),
 'last_cycle',(select result from bt_growth.runs where state in ('ok','partial') order by slot desc limit 1),
 'tasks',(select jsonb_agg(t) from (select * from bt_growth.tasks order by last_seen desc limit 200)t),
 'evidence',(select jsonb_agg(t) from (select * from bt_growth.observations order by observed desc limit 200)t),
 'decisions',(select jsonb_agg(t) from (select * from bt_growth.log order by id desc limit 80)t)
 )) on conflict(day) do nothing;
 return d;
end $$;
revoke all on function bt_growth.checkpoint from public,anon,authenticated,service_role;
create function bt_growth.on_cycle() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.state in ('ok','partial') and old.state='running' then
  begin perform bt_growth.checkpoint();
  exception when others then
   insert into bt_growth.log(engine,action,error,next_step) values('Central','Copia diaria',sqlstate,'Comprobar almacenamiento y reintentar');
  end;
 end if;
 return new;
end $$;
revoke all on function bt_growth.on_cycle from public,anon,authenticated,service_role;
create trigger bt_checkpoint after update of state on bt_growth.runs for each row execute function bt_growth.on_cycle();

-- Check total storage on the first signal of the day and at most once per 100 accepted events.
create function bt_growth.signal_budget() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if ((tg_op='INSERT' and not exists(select from bt_growth.usage where day=new.day)) or (tg_op='UPDATE' and new.signals%100=0)) and pg_database_size(current_database())>=400000000 then return null; end if;
 return new;
end $$;
revoke all on function bt_growth.signal_budget from public,anon,authenticated,service_role;
create trigger bt_signal_budget before insert or update on bt_growth.usage for each row execute function bt_growth.signal_budget();
select bt_growth.checkpoint();
