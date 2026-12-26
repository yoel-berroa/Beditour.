-- Visitas únicas: cada dispositivo suma una vez al día gracias a la marca local anónima, que no se envía.
-- people_visits: primera vez hoy. loose_visits: llegadas sin marca (Europa sin permiso o versión anterior de la página).
alter table bt_growth.hits add column if not exists people_visits integer not null default 0, add column if not exists loose_visits integer not null default 0;
create or replace function bt_growth.hit(ev jsonb) returns void language plpgsql security definer set search_path to '' as $function$
declare p text:=ev->>'page'; k text:=ev->>'event'; ch text:=ev->>'channel'; lng text:=ev->>'lang';
 d date:=(now() at time zone 'America/Santo_Domingo')::date; fst boolean;
begin
 if octet_length(ev::text)>300 or jsonb_typeof(ev)<>'object' or ev-array['page','event','channel','lang','mobile','first']::text[]<>'{}'::jsonb
  or p is null or ((length(p)<=90 and p ~ '^/guia-[a-z0-9]+(-[a-z0-9]+)*$') is not true and p not in
   ('/','/guias','/isla-saona','/saona-vip-4-playas','/isla-catalina','/santo-domingo','/samana','/buggy','/delfines-punta-cana','/barco-privado','/lancha-privada','/jet-ski-punta-cana'))
  or k is null or k not in ('visit','view','start','submit','contact')
  or ch is null or ch not in ('direct','google','bing','search','social','chatgpt','perplexity','claude','gemini','copilot','other','paid')
  or lng is null or lng not in ('es','en','de','pt','fr','it','other') or jsonb_typeof(ev->'mobile') is distinct from 'boolean'
  or (ev ? 'first' and (jsonb_typeof(ev->'first')<>'boolean' or k='contact'))
 then return; end if;
 fst:=(ev->>'first')::boolean;
 -- Topes contra abuso: 20.000 señales y 3.000 filas al día.
 if (select coalesce(sum(views+starts+submits+contacts),0)>=20000 or count(*)>=3000 from bt_growth.hits where day=d) then return; end if;
 insert into bt_growth.hits as h(day,page,channel,lang,mobile,visits,views,starts,submits,contacts,people_starts,people_submits,loose_starts,loose_submits,people_visits,loose_visits)
 values(d,p,ch,lng,(ev->>'mobile')::boolean,(k='visit')::int,(k in ('visit','view'))::int,(k='start')::int,(k='submit')::int,(k='contact')::int,
  (k='start' and fst is true)::int,(k='submit' and fst is true)::int,(k='start' and fst is null)::int,(k='submit' and fst is null)::int,
  (k in ('visit','view') and fst is true)::int,(k='visit' and fst is null)::int)
 on conflict(day,page,channel,lang,mobile) do update set visits=h.visits+excluded.visits,views=h.views+excluded.views,
  starts=h.starts+excluded.starts,submits=h.submits+excluded.submits,contacts=h.contacts+excluded.contacts,
  people_starts=h.people_starts+excluded.people_starts,people_submits=h.people_submits+excluded.people_submits,
  loose_starts=h.loose_starts+excluded.loose_starts,loose_submits=h.loose_submits+excluded.loose_submits,
  people_visits=h.people_visits+excluded.people_visits,loose_visits=h.loose_visits+excluded.loose_visits;
end $function$;
create or replace function public.bt_notify_unique(p_days integer default 1, p_back integer default 0) returns jsonb
language sql stable security definer set search_path to '' as $$
 with b as (select (now() at time zone 'America/Santo_Domingo')::date-greatest(p_back,0) fin),
 h as materialized (select x.* from bt_growth.hits x,b where x.day between greatest(b.fin-least(greatest(p_days,1),365)+1,date '2026-12-26') and b.fin)
 select jsonb_build_object('people',(select coalesce(sum(people_visits),0) from h),'loose',(select coalesce(sum(loose_visits),0) from h),
  'mobile',(select coalesce(sum(people_visits) filter(where mobile),0) from h),
  'days',(select coalesce(jsonb_agg(r order by r.day desc),'[]') from (select day,sum(people_visits) people from h group by day having sum(people_visits)>0) r),
  'channels',(select coalesce(jsonb_agg(r order by r.people desc,r.channel),'[]') from (select channel,sum(people_visits) people from h group by channel having sum(people_visits)>0) r))
$$;
revoke all on function public.bt_notify_unique(integer,integer) from public,anon,authenticated;
grant execute on function public.bt_notify_unique(integer,integer) to service_role;
create or replace function public.bt_notify_ai(p_days integer default 7, p_back integer default 0) returns jsonb
language sql stable security definer set search_path to '' as $$
 with b as (select (now() at time zone 'America/Santo_Domingo')::date-greatest(p_back,0) fin),
 h as (select x.channel,x.page,sum(x.visits) visits,sum(x.people_visits) people,sum(x.loose_visits) loose,sum(x.starts) starts,sum(x.submits) submits,sum(x.contacts) contacts from bt_growth.hits x,b
  where x.day between b.fin-least(greatest(p_days,1),365)+1 and b.fin and x.channel in ('chatgpt','perplexity','claude','gemini','copilot') group by 1,2)
 select coalesce(jsonb_agg(to_jsonb(h) order by visits desc,channel,page),'[]'::jsonb) from h where visits+starts+submits+contacts>0
$$;
