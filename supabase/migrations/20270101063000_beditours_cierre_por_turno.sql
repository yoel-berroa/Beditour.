-- Reserva el mismo día en las excursiones con turnos (propietario, 1/1/2027).
-- Buggy, Adventure Park (día y noche) y delfines cierran 1 hora antes de la recogida del turno; jet ski, 2 horas antes de la actividad.
-- Siguen con cierre la noche anterior: Adventure Park desde Bayahibe o Miches (su recogida sale antes y no hay hora fija) y el catamarán privado.
create table beditour_private.shift_cutoffs(
 tour text not null references beditour_private.cutoffs(tour),shift smallint not null,
 closing time not null,starts time not null check(starts>closing),primary key(tour,shift));
alter table beditour_private.shift_cutoffs enable row level security;
revoke all on beditour_private.shift_cutoffs from public,anon,authenticated;
grant select on beditour_private.shift_cutoffs to service_role;
insert into beditour_private.shift_cutoffs values
 ('Buggy',1,'06:10','07:10'),('Buggy',2,'09:10','10:10'),('Buggy',3,'12:10','13:10'),
 ('Bávaro Adventure Park',1,'06:00','07:00'),('Bávaro Adventure Park',2,'09:00','10:00'),('Bávaro Adventure Park',3,'11:00','12:00'),
 ('Bávaro Adventure Park',4,'16:30','17:30'),
 ('Jet ski en Cañitas',1,'06:00','08:00'),('Jet ski en Cañitas',2,'10:00','12:00');

-- Momento en que cierra. Sin turno, el del último del día. paying: una reserva ya hecha se puede pagar hasta que empieza su turno.
create function beditour_private.closes_at(t text,d date,p_shift int default null,p_origin text default null,p_hotel text default null,p_dolphin jsonb default null,paying boolean default false)
returns timestamp language plpgsql stable security definer set search_path to '' as $$
declare night_before timestamp; h time; r jsonb;
begin
 select (d-1)+closing into strict night_before from beditour_private.cutoffs where tour=beditour_private.park(t);
 if t='Delfines en Punta Cana' then
  if p_hotel is not null then
   r:=coalesce(p_dolphin->'route',(select x.route from beditour_private.dolphin_routes x where x.hotel=p_hotel));
   h:=(r#>>array['slots',coalesce(p_dolphin->>'final',p_dolphin->>'requested'),'0'])::time;
  end if;
  if h is null then select max((s.value->>0)::time) into h from beditour_private.dolphin_routes x,jsonb_each(x.route->'slots') s; end if;
  return coalesce(d+h-case when paying then interval '0' else interval '1 hour' end,night_before);
 end if;
 if t like 'Adventure Park · Catamarán privado%' or (beditour_private.park(t)='Bávaro Adventure Park' and coalesce(p_origin,'Punta Cana')<>'Punta Cana') then return night_before; end if;
 select max(case when paying then c.starts else c.closing end) into h from beditour_private.shift_cutoffs c
  where c.tour=beditour_private.park(t) and case when p_shift is not null then c.shift=p_shift else (c.shift=4)=(t like '%de noche') end;
 return coalesce(d+h,night_before);
end $$;

create function beditour_private.reason(t text,d date,rd timestamp,exceptional boolean,closes timestamp)
returns text language plpgsql stable set search_path to '' as $$
begin
 if d is null or d<rd::date then return 'past'; end if;
 if to_char(d,'MM-DD') in ('12-25','01-01') or (t='Isla Catalina' and extract(isodow from d)>5)
    or (t='Samaná' and extract(isodow from d)=7) or (t in ('Adventure Park · Polaris de noche','Adventure Park · Sacred River de noche') and extract(isodow from d) not in (2,3,4,5,6)) then return 'schedule'; end if;
 if exists(select from beditour_private.blocks where tour=beditour_private.park(t) and day=d) then return 'blocked'; end if;
 if not coalesce(exceptional,false) and rd>=closes then return 'cutoff'; end if;
 return null;
end $$;
create or replace function beditour_private.reason(t text,d date,rd timestamp,exceptional boolean default false)
returns text language sql stable set search_path to '' as $$
 select beditour_private.reason(t,d,rd,exceptional,beditour_private.closes_at(t,d)) $$;

-- La misma cuenta para una reserva concreta.
create function beditour_private.row_closes(r public.beditour_reservations,paying boolean default false)
returns timestamp language sql stable set search_path to '' as $$
 select beditour_private.closes_at(r.excursion,r.excursion_date,coalesce(r.buggy_shift,r.jetski_shift,r.park_shift)::int,r.origin,r.pickup,r.dolphin,paying) $$;
revoke all on function beditour_private.closes_at(text,date,int,text,text,jsonb,boolean),beditour_private.reason(text,date,timestamp,boolean,timestamp),beditour_private.row_closes(public.beditour_reservations,boolean) from public,anon,authenticated;
grant execute on function beditour_private.closes_at(text,date,int,text,text,jsonb,boolean),beditour_private.reason(text,date,timestamp,boolean,timestamp),beditour_private.row_closes(public.beditour_reservations,boolean) to service_role;

-- Cambios puntuales sobre las funciones publicadas; si alguna no es la esperada, no se aplica nada.
do $do$
declare c record; src text;
begin
 for c in select * from (values
  ('beditour_private.booking_guard()'::regprocedure,
   $a$if beditour_private.reason(new.excursion,new.excursion_date,rd,new.late or (tg_op='UPDATE' and new.excursion='Delfines en Punta Cana')) is not null$a$,
   $b$if beditour_private.reason(new.excursion,new.excursion_date,rd,new.late or (tg_op='UPDATE' and new.excursion='Delfines en Punta Cana'),beditour_private.row_closes(new,tg_op='UPDATE')) is not null$b$),
  ('beditour_private.jetski_guard()'::regprocedure,
   $a$clock_timestamp() at time zone 'America/Santo_Domingo')='cutoff'$a$,
   $b$clock_timestamp() at time zone 'America/Santo_Domingo',false,beditour_private.row_closes(new))='cutoff'$b$),
  ('public.beditour_payable(uuid)'::regprocedure,
   $a$'America/Santo_Domingo',late or dolphin is not null) is null$a$,
   $b$'America/Santo_Domingo',late or dolphin is not null,beditour_private.row_closes(r,true)) is null$b$),
  ('public.beditour_window(text,date,uuid)'::regprocedure,
   $a$'cutoff',to_char(closing_time,'HH24:MI'),$a$,
   $b$'cutoff',to_char(closing_time,'HH24:MI'),'shifts',case when p_tour not like 'Adventure Park · Catamarán privado%' then (select jsonb_object_agg(s.shift,to_char(s.closing,'HH24:MI')) from beditour_private.shift_cutoffs s where s.tour=beditour_private.park(p_tour) and (s.shift=4)=(p_tour like '%de noche')) end,$b$),
  ('beditour_private.manage_core(jsonb)'::regprocedure,
   $a$return jsonb_build_object('hours',(select jsonb_object_agg(tour,to_char(closing,'HH24:MI')) from beditour_private.cutoffs),$a$,
   $b$return jsonb_build_object('hours',(select jsonb_object_agg(tour,to_char(closing,'HH24:MI')) from beditour_private.cutoffs),
    'shifts',(select jsonb_object_agg(z.tour,z.h) from (select tour,jsonb_agg(to_char(closing,'HH24:MI') order by shift) h from beditour_private.shift_cutoffs group by tour) z),$b$),
  ('public.beditour_backup_worker(jsonb)'::regprocedure,$a$'beditour_private.cutoffs',$a$,$b$'beditour_private.cutoffs','beditour_private.shift_cutoffs',$b$)
 ) x(f,old,new) loop
  src:=pg_get_functiondef(c.f);
  if (length(src)-length(replace(src,c.old,'')))/length(c.old)<>1 then raise exception 'La función % no es la esperada',c.f; end if;
  execute replace(src,c.old,c.new);
 end loop;
end $do$;
