-- Búsquedas mensuales en Google (Planificador de palabras clave, por tramos) junto a Bing y Search Console. Frases agregadas, sin personas.
create table bt_growth.google_keywords(
 query text primary key check(length(query)<=90 and query=lower(query)), lang text not null check(lang ~ '^[a-z]{2}$'), topic text not null,
 searches_min int not null check(searches_min>0), searches_max int not null, question boolean not null default false, checked date not null default current_date,
 check(searches_max>searches_min));
alter table bt_growth.google_keywords enable row level security;
revoke all on bt_growth.google_keywords from public,anon,authenticated;

-- Mismas columnas de antes y, al final, las de Google.
do $m$
declare v text:=rtrim(pg_get_viewdef('bt_growth.topic_demand'::regclass),'; '||chr(10));
begin
 execute 'create or replace view bt_growth.topic_demand with (security_invoker=true) as
 select coalesce(a.query,k.query) query,coalesce(a.topic,k.topic) topic,a.bing_searches,a.bing_previous,a.by_country,a.bing_checked,a.google_impressions,a.google_clicks,a.google_position,a.google_page,
  k.searches_min google_searches_min,k.searches_max google_searches_max,k.question,k.checked google_checked
 from ('||v||') a full join bt_growth.google_keywords k on k.query=a.query';
end $m$;
revoke all on bt_growth.topic_demand from public,anon,authenticated;
