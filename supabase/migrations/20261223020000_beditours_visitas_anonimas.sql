-- Visitas anónimas: solo sumas por día. Sin sesión, sin identificador, sin IP y sin vínculo con reservas.
create table bt_growth.hits(
 day date not null, page text not null, channel text not null, lang text not null, mobile boolean not null,
 visits int not null default 0, views int not null default 0, starts int not null default 0, submits int not null default 0, contacts int not null default 0,
 primary key(day,page,channel,lang,mobile));
alter table bt_growth.hits enable row level security;
revoke all on bt_growth.hits from public, anon, authenticated;

create function bt_growth.hit(ev jsonb) returns void language plpgsql security definer set search_path to '' as $f$
declare p text:=ev->>'page'; k text:=ev->>'event'; ch text:=ev->>'channel'; lng text:=ev->>'lang';
 d date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if octet_length(ev::text)>300 or jsonb_typeof(ev)<>'object' or ev-array['page','event','channel','lang','mobile']::text[]<>'{}'::jsonb
  or p is null or ((length(p)<=90 and p ~ '^/guia-[a-z0-9]+(-[a-z0-9]+)*$') is not true and p not in
   ('/','/guias','/isla-saona','/saona-vip-4-playas','/isla-catalina','/santo-domingo','/samana','/buggy','/delfines-punta-cana','/barco-privado','/lancha-privada'))
  or k is null or k not in ('visit','view','start','submit','contact')
  or ch is null or ch not in ('direct','google','bing','search','social','chatgpt','perplexity','claude','gemini','copilot','other','paid')
  or lng is null or lng not in ('es','en','de','pt','fr','it','other') or jsonb_typeof(ev->'mobile') is distinct from 'boolean'
 then return; end if;
 -- Topes contra abuso: 20.000 señales y 3.000 filas al día.
 if (select coalesce(sum(views+starts+submits+contacts),0)>=20000 or count(*)>=3000 from bt_growth.hits where day=d) then return; end if;
 insert into bt_growth.hits as h values(d,p,ch,lng,(ev->>'mobile')::boolean,(k='visit')::int,(k in ('visit','view'))::int,(k='start')::int,(k='submit')::int,(k='contact')::int)
 on conflict(day,page,channel,lang,mobile) do update set visits=h.visits+excluded.visits,views=h.views+excluded.views,
  starts=h.starts+excluded.starts,submits=h.submits+excluded.submits,contacts=h.contacts+excluded.contacts;
end $f$;
revoke all on function bt_growth.hit(jsonb) from public;
grant execute on function bt_growth.hit(jsonb) to anon;
create function public.beditour_hit(ev jsonb) returns void language sql set search_path to '' as $f$select bt_growth.hit(ev)$f$;
revoke all on function public.beditour_hit(jsonb) from public;
grant execute on function public.beditour_hit(jsonb) to anon;

create function bt_control.visits(p_days int,p_end date) returns jsonb language sql stable set search_path to '' as $f$
 with t as (select (now() at time zone 'America/Santo_Domingo')::date today),
 b as (select coalesce(p_end,today) fin, coalesce(p_end,today)-p_days+1 ini, today from t),
 h as materialized (select x.* from bt_growth.hits x,b where x.day between b.ini and b.fin)
 select jsonb_build_object(
  'started',(select min(day) from bt_growth.hits),
  'today',(select coalesce(sum(visits),0) from bt_growth.hits,b where day=b.today),
  'yesterday',(select coalesce(sum(visits),0) from bt_growth.hits,b where day=b.today-1),
  'previous',(select coalesce(sum(visits),0) from bt_growth.hits,b where day between b.ini-p_days and b.ini-1),
  'total',(select jsonb_build_object('visits',coalesce(sum(visits),0),'views',coalesce(sum(views),0),'starts',coalesce(sum(starts),0),'submits',coalesce(sum(submits),0),'contacts',coalesce(sum(contacts),0)) from h),
  'days',(select coalesce(jsonb_agg(r order by r.day desc),'[]') from (select day,sum(visits) visits,sum(views) views from h group by day) r),
  'pages',(select coalesce(jsonb_agg(r order by r.views desc,r.page),'[]') from (select page,sum(views) views,sum(visits) visits,sum(starts) starts,sum(submits) submits,sum(contacts) contacts from h group by page) r),
  'channels',(select coalesce(jsonb_agg(r order by r.visits desc),'[]') from (select channel,sum(visits) visits from h group by channel having sum(visits)>0) r),
  'langs',(select coalesce(jsonb_agg(r order by r.visits desc),'[]') from (select lang,sum(visits) visits from h group by lang having sum(visits)>0) r),
  'mobile',(select coalesce(sum(visits) filter(where mobile),0) from h))
$f$;
revoke all on function bt_control.visits(int,date) from public;
create or replace function public.beditour_control_admin(p_days integer default 30, p_end date default null::date) returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
begin
 if auth.uid() is null or public.beditour_admin_access() is not true then raise exception 'No autorizado' using errcode='42501';end if;
 return bt_control.overview(p_days,p_end)||jsonb_build_object('visits',bt_control.visits(p_days,p_end));
end $f$;
