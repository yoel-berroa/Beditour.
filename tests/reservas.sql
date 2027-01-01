-- Run as postgres in an isolated transaction. No test record or notification is committed.
begin;
set local timezone='Pacific/Auckland';
do $$
declare c record; gap timestamp; n int:=0;
begin
 for c in select * from beditour_private.cutoffs k where k.tour<>'Delfines en Punta Cana' and not exists(select from beditour_private.shift_cutoffs s where s.tour=k.tour) loop
   gap:=date '2027-01-04'+c.closing;
   if beditour_private.reason(c.tour,'2027-01-05',gap-interval '1 second') is not null
   or beditour_private.reason(c.tour,'2027-01-05',gap) is distinct from 'cutoff'
   or beditour_private.reason(c.tour,'2027-01-05',gap+interval '1 second') is distinct from 'cutoff'
   then raise exception 'boundary %',c.tour; end if;
   n:=n+1;
 end loop;
 if n<>7 then raise exception 'catalog'; end if;
 if beditour_private.reason('Isla Catalina','2027-01-03','2027-01-01') is distinct from 'schedule'
 or beditour_private.reason('Samaná','2027-01-03','2027-01-01') is distinct from 'schedule'
 or beditour_private.reason('Isla Saona','2027-01-01','2026-12-01') is distinct from 'schedule'
 then raise exception 'calendar'; end if;
end $$;
set local role authenticated;
do $$ begin
 begin perform public.beditour_manage('{"action":"read"}'); raise exception 'no auth';
 exception when insufficient_privilege then null; end;
 begin perform public.beditour_window('Buggy'); raise exception 'no service role';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
-- Synthetic, transient confirmed account for the private admin procedures.
select set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
insert into auth.users(id,email,email_confirmed_at) values(auth.uid(),auth.uid()::text||'@example.invalid',now());
insert into beditour_private.admin_emails(email) values(auth.uid()::text||'@example.invalid');
create function pg_temp.book(t text,d date,tk uuid default null) returns uuid language plpgsql as $$
declare new_id uuid; b boolean:=t in ('Lancha privada','Barco privado');
begin
 insert into public.beditour_reservations(request_id,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,
  customer_name,whatsapp,email,pickup,payment_method,group_size,extra_usd,rate_key,late_token)
 values(gen_random_uuid(),t,d,case when b then 'Bayahibe' else 'Punta Cana' end,case when b then 0 else 1 end,0,0,
  case when b then 0 else 65 end,case when b then 0 else 45 end,'Prueba Interna','+18095550100','qa@example.invalid','Hotel Test','cash',
  case when b then 3 end,case when t='Lancha privada' then 1050 when b then 2565 else 0 end,'test',tk) returning id into new_id;
 return new_id;
end $$;
set local role service_role;
do $$
declare d date:=(clock_timestamp() at time zone 'America/Santo_Domingo')::date; r record;
begin
 begin perform pg_temp.book('Lancha privada',d); raise exception 'same day';
 exception when raise_exception then if sqlerrm<>'BEDITOUR_CLOSED' then raise; end if; end;
 perform pg_temp.book('Barco privado',d+2);
 perform pg_temp.book('Barco privado',d+2);
 perform pg_temp.book('Barco privado',d+2);
 perform pg_temp.book('Lancha privada',d+2);
 if exists(select from public.beditour_reservations where rate_key='test' and email='qa@example.invalid' and
   (availability<>'requested' or paypal_link is not null or tracking_key is null or reservation_status<>'pending')) then raise exception 'prepayment'; end if;
 perform pg_temp.book('Santo Domingo',date '2030-02-06');
 if not exists(select from public.beditour_reservations where email='qa@example.invalid' and excursion='Santo Domingo' and reservation_status='confirmed' and total_usd=65) then raise exception 'direct'; end if;
end $$;
reset role;
set local role authenticated;
do $$
declare r record; n integer:=0; payload jsonb; d date:=(clock_timestamp() at time zone 'America/Santo_Domingo')::date; token uuid;
begin
 perform public.beditour_manage('{"action":"read"}');
 perform public.beditour_manage('{"action":"cutoff","tour":"Buggy","time":"20:30"}');
 if public.beditour_manage('{"action":"read"}')#>>'{hours,Buggy}'<>'20:30' then raise exception 'hours'; end if;
 perform public.beditour_manage(jsonb_build_object('action','block','tour','Barco privado','date',d+2));
 for r in select id,excursion_date,updated_at from public.beditour_reservations where email='qa@example.invalid' and excursion='Barco privado' loop
   n:=n+1;
   payload:=jsonb_build_object('action','approve','id',r.id,'version',r.updated_at,'date',r.excursion_date,'vessel','QA-01');
   begin update public.beditour_reservations set reservation_status='confirmed' where id=r.id; raise exception 'manual confirmation';
   exception when check_violation then null; end;
   if n=1 then
     begin perform public.beditour_manage(payload); raise exception 'blocked'; exception when raise_exception then if sqlerrm<>'BEDITOUR_CLOSED' then raise; end if; end;
     perform public.beditour_manage(jsonb_build_object('action','reopen','tour','Barco privado','date',d+2));
     perform public.beditour_manage(payload);
   elsif n=2 then
     begin perform public.beditour_manage(payload||'{"vessel":"qa 01"}'); raise exception 'double booking'; exception when unique_violation then null; end;
     perform public.beditour_manage(payload||'{"vessel":"QA-02"}');
   else
     perform public.beditour_manage(payload||jsonb_build_object('action','propose','date',d+3));
     if not exists(select from public.beditour_reservations where id=r.id and proposed_date=d+3 and paypal_link is null) then raise exception 'proposal'; end if;
     perform public.beditour_manage(payload||'{"action":"reject"}');
   end if;
 end loop;
 if n<>3 then raise exception 'admin'; end if;
 token:=(public.beditour_manage(jsonb_build_object('action','invite','tour','Lancha privada','date',d))->>'token')::uuid;
 perform set_config('test.late',token::text,true);
end $$;
reset role;
set local role service_role;
do $$
declare r record; d date:=(clock_timestamp() at time zone 'America/Santo_Domingo')::date; tk uuid:=current_setting('test.late')::uuid;
begin
 perform pg_temp.book('Lancha privada',d,tk);
 begin perform pg_temp.book('Lancha privada',d,tk); raise exception 'reused';
 exception when raise_exception then if sqlerrm<>'BEDITOUR_INVALID_INVITATION' then raise; end if; end;
 select * into strict r from public.beditour_reservations where email='qa@example.invalid' and vessel='QA01';
 if not public.beditour_payable(r.paypal_link) or r.reservation_status<>'pending' then raise exception 'bad approval'; end if;
 if public.beditour_notice_take(r.notice_id)->>'event'<>'approved' or public.beditour_notice_take(r.notice_id) is not null then raise exception 'queue'; end if;
 update public.beditour_reservations set paypal_attempt=gen_random_uuid(),paypal_state='capturing',paypal_order_id='ORDERTEST1234' where id=r.id;
 begin update public.beditour_reservations set availability='secured',reservation_status='confirmed',paypal_state='paid',paypal_received_usd=1025,paypal_capture_id='CAPTEST1',paypal_received_at=now() where id=r.id;
 raise exception 'incorrect amount'; exception when check_violation then null; end;
 update public.beditour_reservations set availability='secured',reservation_status='confirmed',paypal_state='paid',paypal_received_usd=1026,paypal_capture_id='CAPTEST1',paypal_received_at=now() where id=r.id;
 if public.beditour_payable(r.paypal_link) or (public.beditour_track(r.tracking_key)->>'availability') is distinct from 'secured' then raise exception 'repeat'; end if;
end $$;
select 'verified' as result,count(*) as test_rows from public.beditour_reservations where email='qa@example.invalid';
rollback;
