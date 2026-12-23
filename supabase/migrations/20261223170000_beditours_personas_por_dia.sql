-- Personas aproximadas: el dispositivo dice si es su primera vez hoy en ese formulario. Sin identificador.
-- «loose» son las veces sin esa indicación: historial previo o visitantes que no aceptaron la marca.
alter table bt_growth.hits add column people_starts int not null default 0, add column people_submits int not null default 0,
 add column loose_starts int not null default 0, add column loose_submits int not null default 0;
update bt_growth.hits set loose_starts=starts,loose_submits=submits where starts+submits>0;

create or replace function bt_growth.hit(ev jsonb) returns void language plpgsql security definer set search_path to '' as $f$
declare p text:=ev->>'page'; k text:=ev->>'event'; ch text:=ev->>'channel'; lng text:=ev->>'lang';
 d date:=(now() at time zone 'America/Santo_Domingo')::date; fst boolean;
begin
 if octet_length(ev::text)>300 or jsonb_typeof(ev)<>'object' or ev-array['page','event','channel','lang','mobile','first']::text[]<>'{}'::jsonb
  or p is null or ((length(p)<=90 and p ~ '^/guia-[a-z0-9]+(-[a-z0-9]+)*$') is not true and p not in
   ('/','/guias','/isla-saona','/saona-vip-4-playas','/isla-catalina','/santo-domingo','/samana','/buggy','/delfines-punta-cana','/barco-privado','/lancha-privada'))
  or k is null or k not in ('visit','view','start','submit','contact')
  or ch is null or ch not in ('direct','google','bing','search','social','chatgpt','perplexity','claude','gemini','copilot','other','paid')
  or lng is null or lng not in ('es','en','de','pt','fr','it','other') or jsonb_typeof(ev->'mobile') is distinct from 'boolean'
  or (ev ? 'first' and (jsonb_typeof(ev->'first')<>'boolean' or k not in ('start','submit')))
 then return; end if;
 fst:=(ev->>'first')::boolean;
 -- Topes contra abuso: 20.000 señales y 3.000 filas al día.
 if (select coalesce(sum(views+starts+submits+contacts),0)>=20000 or count(*)>=3000 from bt_growth.hits where day=d) then return; end if;
 insert into bt_growth.hits as h(day,page,channel,lang,mobile,visits,views,starts,submits,contacts,people_starts,people_submits,loose_starts,loose_submits)
 values(d,p,ch,lng,(ev->>'mobile')::boolean,(k='visit')::int,(k in ('visit','view'))::int,(k='start')::int,(k='submit')::int,(k='contact')::int,
  (k='start' and fst is true)::int,(k='submit' and fst is true)::int,(k='start' and fst is null)::int,(k='submit' and fst is null)::int)
 on conflict(day,page,channel,lang,mobile) do update set visits=h.visits+excluded.visits,views=h.views+excluded.views,
  starts=h.starts+excluded.starts,submits=h.submits+excluded.submits,contacts=h.contacts+excluded.contacts,
  people_starts=h.people_starts+excluded.people_starts,people_submits=h.people_submits+excluded.people_submits,
  loose_starts=h.loose_starts+excluded.loose_starts,loose_submits=h.loose_submits+excluded.loose_submits;
end $f$;

-- Se compara por día y página: la misma persona puede volver por otro canal o idioma para terminar.
create or replace function public.bt_notify_funnel(p_days integer default 7,p_back integer default 0) returns jsonb
 language sql stable security definer set search_path to '' as $f$
 with b as (select (now() at time zone 'America/Santo_Domingo')::date-greatest(p_back,0) fin),
 h as materialized (select x.* from bt_growth.hits x,b where x.day between b.fin-least(greatest(p_days,1),365)+1 and b.fin and x.starts+x.submits+x.contacts>0),
 g as materialized (select day,page,sum(starts) starts,sum(submits) submits,sum(contacts) contacts,sum(people_starts) people,sum(people_submits) people_sent,
   greatest(sum(people_starts)-sum(people_submits),0) people_left,sum(loose_starts) loose,sum(loose_submits) loose_sent,greatest(sum(loose_starts)-sum(loose_submits),0) loose_left from h group by day,page)
 select jsonb_build_object('from',(select fin-least(greatest(p_days,1),365)+1 from b),'to',(select fin from b),
  'total',(select jsonb_build_object('starts',coalesce(sum(starts),0),'submits',coalesce(sum(submits),0),'left',coalesce(sum(greatest(starts-submits,0)),0),'contacts',coalesce(sum(contacts),0),
    'people',coalesce(sum(people),0),'people_sent',coalesce(sum(people_sent),0),'people_left',coalesce(sum(people_left),0),'loose',coalesce(sum(loose),0),'loose_sent',coalesce(sum(loose_sent),0)) from g),
  'tours',(select coalesce(jsonb_agg(r order by r.people_left desc,r.loose_left desc,r.page),'[]') from (select page,sum(starts) starts,sum(submits) submits,sum(greatest(starts-submits,0)) "left",sum(contacts) contacts,
    sum(people) people,sum(people_sent) people_sent,sum(people_left) people_left,sum(loose_left) loose_left from g group by page having sum(starts)+sum(submits)>0) r),
  'cases',(select coalesce(jsonb_agg(r order by r.day desc,r.people_left desc,r.page),'[]') from (select h.day,h.page,h.channel,h.lang,h.mobile,greatest(h.starts-h.submits,0) "left",h.contacts,
    least(greatest(h.people_starts-h.people_submits,0),g.people_left) people_left,least(greatest(h.loose_starts-h.loose_submits,0),g.loose_left) loose_left
    from h join g using(day,page) where least(greatest(h.people_starts-h.people_submits,0),g.people_left)+least(greatest(h.loose_starts-h.loose_submits,0),g.loose_left)>0 order by h.day desc limit 20) r))
$f$;
