-- Cinco unidades en Buggy: clásico 75, familiar de tubos 120, Kayo 85, Kayo familiar 160 y ATV 55 (US$ por unidad).
alter table public.beditour_reservations
 add column buggy_kayo smallint not null default 0 check (buggy_kayo between 0 and 100),
 add column buggy_kayo_family smallint not null default 0 check (buggy_kayo_family between 0 and 100),
 add column buggy_atv smallint not null default 0 check (buggy_atv between 0 and 100);
grant select (buggy_kayo,buggy_kayo_family,buggy_atv) on public.beditour_reservations to authenticated;
do $m$
declare d text; n text; a text; b text;
begin
 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_pricing';
 a:='((buggy_double * 75) + (buggy_family * 120))';
 n:=replace(d,a,'(buggy_double*75 + buggy_family*120 + buggy_kayo*85 + buggy_kayo_family*160 + buggy_atv*55)');
 if n=d then raise exception 'beditour_pricing cambió';end if;
 execute 'alter table public.beditour_reservations drop constraint beditour_pricing, add constraint beditour_pricing '||n;

 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_vehicles';
 a:='((buggy_double + buggy_family) > 0)';
 b:='(buggy_family IS NULL)';
 if strpos(d,a)=0 or strpos(d,b)=0 then raise exception 'beditour_vehicles cambió';end if;
 n:=replace(replace(d,a,'(buggy_double + buggy_family + buggy_kayo + buggy_kayo_family + buggy_atv > 0)'),b,'(buggy_family IS NULL) AND (buggy_kayo + buggy_kayo_family + buggy_atv = 0)');
 execute 'alter table public.beditour_reservations drop constraint beditour_vehicles, add constraint beditour_vehicles '||n;

 -- 100 unidades de cada tipo: 49 500.
 select pg_get_constraintdef(oid) into strict d from pg_constraint where conrelid='public.beditour_reservations'::regclass and conname='beditour_reservations_extra_usd_check';
 n:=replace(d,'19500','49500');
 if n=d then raise exception 'extra_usd cambió';end if;
 execute 'alter table public.beditour_reservations drop constraint beditour_reservations_extra_usd_check, add constraint beditour_reservations_extra_usd_check '||n;

 d:=pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure);
 n:=replace(d,$a$'family',buggy_family,$a$,$a$'family',buggy_family,'kayo',buggy_kayo,'kayoFamily',buggy_kayo_family,'atv',buggy_atv,$a$);
 if n=d then raise exception 'bt_notify_claim cambió';end if;
 execute n;
end $m$;
