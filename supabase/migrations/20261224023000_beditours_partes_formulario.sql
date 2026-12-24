-- Hasta qué parte del formulario llegan. Solo sumas por día, excursión y parte: nada de lo que se escribe ni quién fue.
create table bt_growth.form_steps(
 day date not null, page text not null, part smallint not null check(part between 1 and 4), person boolean not null, n integer not null default 0,
 primary key(day,page,part,person));
alter table bt_growth.form_steps enable row level security;
revoke all on bt_growth.form_steps from public,anon,authenticated;

create function bt_growth.form_step(ev jsonb) returns void language plpgsql security definer set search_path to '' as $f$
declare p text:=ev->>'page'; d date:=(now() at time zone 'America/Santo_Domingo')::date; a int; b int;
begin
 if ev is null or octet_length(ev::text)>200 or jsonb_typeof(ev)<>'object' or ev-array['page','from','to','person']::text[]<>'{}'::jsonb
  or p is null or p not in ('/isla-saona','/saona-vip-4-playas','/isla-catalina','/santo-domingo','/samana','/buggy','/delfines-punta-cana','/barco-privado','/lancha-privada')
  or (ev->>'from') !~ '^[0-3]$' or (ev->>'to') !~ '^[1-4]$' or jsonb_typeof(ev->'person') is distinct from 'boolean' then return;end if;
 a:=(ev->>'from')::int;b:=(ev->>'to')::int;
 if a is null or b is null or a>=b then return;end if;
 -- Tope contra abuso.
 if (select coalesce(sum(n),0)>=20000 from bt_growth.form_steps where day=d) then return;end if;
 insert into bt_growth.form_steps as s(day,page,part,person,n) select d,p,g,(ev->>'person')::boolean,1 from generate_series(a+1,b) g
  on conflict(day,page,part,person) do update set n=s.n+1;
end $f$;
create function public.beditour_form_step(ev jsonb) returns void language sql set search_path to '' as $f$ select bt_growth.form_step(ev) $f$;
revoke all on function bt_growth.form_step(jsonb),public.beditour_form_step(jsonb) from public,anon,authenticated;
grant execute on function bt_growth.form_step(jsonb),public.beditour_form_step(jsonb) to anon;

-- Las partes se miden en días completos desde el 24/12; lo anterior no se da por «sin llenar».
do $do$
declare s text:=pg_get_functiondef('public.bt_notify_funnel(integer,integer)'::regprocedure); a text:='''cases'',(select'; c text:='sum(loose_left) loose_left from g group by page';
begin
 if position(a in s)=0 or position(c in s)=0 or position('form_steps' in s)>0 then raise exception 'funnel changed; inspect before modifying';end if;
 execute replace(replace(s,c,'coalesce(sum(people) filter(where day>=''2026-12-24''),0) m_people,coalesce(sum(people_sent) filter(where day>=''2026-12-24''),0) m_people_sent,coalesce(sum(loose) filter(where day>=''2026-12-24''),0) m_loose,coalesce(sum(loose_sent) filter(where day>=''2026-12-24''),0) m_loose_sent,'||c),a,'''steps'',(select coalesce(jsonb_agg(z),''[]'') from (select q.page,q.person,q.part,sum(q.n) n from bt_growth.form_steps q,b where q.day>=''2026-12-24'' and q.day between b.fin-least(greatest(p_days,1),365)+1 and b.fin group by 1,2,3) z),
  '||a);
end $do$;
