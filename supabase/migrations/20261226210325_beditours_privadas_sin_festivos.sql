-- Orden del propietario: la lancha y el barco privados tampoco salen el 25 de diciembre ni el 1 de enero.
create or replace function beditour_private.reason(t text, d date, rd timestamp without time zone, exceptional boolean default false)
 returns text language plpgsql stable set search_path to '' as $function$
declare cutoff time;
begin
 select closing into strict cutoff from beditour_private.cutoffs where tour=t;
 if d is null or d<rd::date then return 'past'; end if;
 if to_char(d,'MM-DD') in ('12-25','01-01') or (t='Isla Catalina' and extract(isodow from d)>5)
    or (t='Saona Vip 4 playas' and extract(isodow from d) not in (1,3,5)) or (t='Samaná' and extract(isodow from d)=7) then return 'schedule'; end if;
 if exists(select from beditour_private.blocks where tour=t and day=d) then return 'blocked'; end if;
 if not coalesce(exceptional,false) and rd >= (d-1)+cutoff then return 'cutoff'; end if;
 return null;
end $function$;
