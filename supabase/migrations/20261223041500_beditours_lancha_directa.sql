-- Lancha privada: desde pasado mañana se reserva con el anticipo directo; para mañana sigue la revisión de disponibilidad.
alter table public.beditour_reservations add column instant boolean not null default false;
grant select (instant) on public.beditour_reservations to authenticated;
do $do$
declare c text; s text; t text; a text; b text;
begin
 -- La lancha se asigna después: solo las reservas directas pueden estar aprobadas o confirmadas sin embarcación.
 select pg_get_constraintdef(oid) into c from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_private_lifecycle';
 t:=replace(c,'((vessel IS NOT NULL)','(((vessel IS NOT NULL) OR instant)');
 if t=c then raise exception 'ciclo'; end if;
 alter table public.beditour_reservations drop constraint beditour_private_lifecycle;
 execute 'alter table public.beditour_reservations add constraint beditour_private_lifecycle '||t;

 s:=pg_get_functiondef('beditour_private.booking_guard()'::regprocedure);
 a:='new.payment_method:=''online''; new.paypal_link:=null; new.reservation_status:=''pending''; new.availability:=''requested'';
   else new.reservation_status:=''confirmed''; end if;';
 b:='new.payment_method:=''online''; new.reservation_status:=''pending'';
     new.instant:=new.excursion=''Lancha privada'' and new.late_token is null and new.excursion_date>=(clock_timestamp() at time zone ''America/Santo_Domingo'')::date+2;
     new.availability:=case when new.instant then ''approved'' else ''requested'' end;
     new.paypal_link:=case when new.instant then gen_random_uuid() end;
   else new.reservation_status:=''confirmed''; new.instant:=false; end if;';
 if position(a in s)=0 then raise exception 'alta'; end if; s:=replace(s,a,b);
 a:='new.late_token is distinct from old.late_token then'; if position(a in s)=0 then raise exception 'inmutable'; end if;
 s:=replace(s,a,'new.late_token is distinct from old.late_token or new.instant<>old.instant then');
 a:='(new.vessel is distinct from old.vessel or'; if position(a in s)=0 then raise exception 'asegurada'; end if;
 s:=replace(s,a,'((old.vessel is not null and new.vessel is distinct from old.vessel) or');
 execute s;

 -- Si no pagó a tiempo y ya es para mañana, el enlace espera a que se asigne una lancha.
 s:=pg_get_functiondef('public.beditour_payable(uuid)'::regprocedure);
 a:='(availability=''approved'' and reservation_status=''pending'')'; if position(a in s)=0 then raise exception 'pagable'; end if;
 s:=replace(s,a,'(availability=''approved'' and reservation_status=''pending'' and (not instant or vessel is not null
      or excursion_date>=(clock_timestamp() at time zone ''America/Santo_Domingo'')::date+2))');
 execute s;

 -- Asignar embarcación a una reserva directa, desde el panel o desde Telegram.
 s:=pg_get_functiondef('beditour_private.manage_core(jsonb)'::regprocedure);
 a:=' if a in (''approve'',''reject'',''propose'') then'; if position(a in s)=0 then raise exception 'gestión'; end if;
 s:=replace(s,a,' if a=''assign'' then
   select * into strict r from public.beditour_reservations where id=(cmd->>''id'')::uuid for update;
   if r.availability not in (''approved'',''secured'') or r.vessel is not null or r.updated_at is distinct from (cmd->>''version'')::timestamptz then raise exception ''BEDITOUR_STALE''; end if;
   u:=regexp_replace(upper(cmd->>''vessel''),''[ ._-]'','''',''g'');
   if u is null or u !~ ''^[A-Z0-9]{1,40}$'' then raise exception ''BEDITOUR_VESSEL_REQUIRED''; end if;
   insert into beditour_private.vessels(code,tour) values(u,r.excursion) on conflict do nothing;
   if not exists(select from beditour_private.vessels where code=u and tour=r.excursion) then raise exception ''BEDITOUR_VESSEL_TYPE''; end if;
   update public.beditour_reservations set vessel=u where id=r.id;
   return ''{"ok":true}''::jsonb;
 end if;
'||a);
 execute s;

 alter table bt_notify.private_intents drop constraint private_intents_action_check;
 alter table bt_notify.private_intents add constraint private_intents_action_check check(action in ('approve','reject','propose','assign'));
 s:=pg_get_functiondef('public.bt_notify_private(jsonb)'::regprocedure);
 a:='   if act=''approve'' then
    if r.availability not in (''requested'',''proposed'') then return'; if position(a in s)=0 then raise exception 'bot 1'; end if;
 s:=replace(s,a,'   if act in (''approve'',''assign'') then
    if act=''assign'' and (r.availability not in (''approved'',''secured'') or r.vessel is not null) or act=''approve'' and r.availability not in (''requested'',''proposed'') then return');
 a:='if why is not null and why<>''cutoff'' then'; if position(a in s)=0 then raise exception 'bot 1b'; end if;
 s:=replace(s,a,'if act=''approve'' and why is not null and why<>''cutoff'' then');
 a:='''policy'',r.policy_accepted_at is not null,'; if position(a in s)=0 then raise exception 'bot 2'; end if;
 s:=replace(s,a,a||'''instant'',r.instant,''received'',coalesce(r.paypal_received_usd,0),''payable'',public.beditour_payable(r.paypal_link),');
 a:='total_usd total,vessel
'; if position(a in s)=0 then raise exception 'bot 3'; end if;
 s:=replace(s,a,'total_usd total,vessel,instant
');
 execute s;

 s:=pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure);
 a:='''zone'',hotel_zone)'; if position(a in s)=0 then raise exception 'cola'; end if;
 s:=replace(s,a,'''zone'',hotel_zone,''vessel'',vessel,''instant'',instant,''link'',case when j.channel=''client'' and instant and availability=''approved'' then paypal_link end)');
 execute s;
end $do$;

-- Aviso al titular en Telegram cuando entra el anticipo de una privada.
create function bt_notify.private_paid() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
 insert into bt_notify.jobs(booking,channel,revision) values(new.id,'telegram',1) on conflict do nothing;
 begin perform bt_notify.wake('drain'); exception when others then null; end;
 return new;
exception when others then return new;
end $f$;
revoke all on function bt_notify.private_paid() from public, anon, authenticated;
create trigger bt_private_paid after update of availability on public.beditour_reservations
 for each row when (new.availability='secured' and old.availability is distinct from 'secured') execute function bt_notify.private_paid();
