-- Análisis semanal de la competencia: resultados públicos de búsqueda, huecos y mejoras. Sin datos de clientes.
create table bt_growth.rivals(
 day date not null default (now() at time zone 'America/Santo_Domingo')::date, query text not null check(length(query)<=90 and query=lower(query)),
 lang text not null check(lang ~ '^[a-z]{2}$'), topic text not null check(length(topic)<=30), rank smallint not null check(rank between 1 and 30),
 domain text not null check(domain ~ '^[a-z0-9.-]{3,80}$'), kind text not null check(kind in ('plataforma','agencia','hotel','blog','parque','otro')),
 url text not null check(url ~ '^https://[^?#[:space:]]{4,300}$'), title text not null check(length(title) between 1 and 200),
 primary key(day,query,domain));
create table bt_growth.rival_gaps(
 code text primary key check(code ~ '^[a-z0-9-]{3,80}$'), kind text not null check(kind in ('ficha','guia','oferta')),
 query text not null check(length(query)<=90), topic text not null check(length(topic)<=30), page text check(page ~ '^/[a-z0-9-]{0,100}$'),
 action text not null check(length(action) between 5 and 300), why text not null check(length(why) between 5 and 500),
 level text not null default 'media' check(level in ('alta','media','baja')), state text not null default 'pendiente' check(state in ('pendiente','hecha','descartada')),
 made timestamptz not null default now(), done timestamptz, result text check(length(result)<=500),
 change text not null check(change in ('titulo','preguntas','texto','enlaces','fotos','guia','oferta')), before jsonb, after jsonb, measured date,
 verdict text check(verdict in ('funciono','igual','empeoro','sin-datos')), lesson text check(length(lesson)<=400), check((state='hecha')=(done is not null)));
create table bt_growth.rival_reports(
 day date primary key, summary text not null check(length(summary) between 10 and 900), made timestamptz not null default now(), sent timestamptz);
alter table bt_growth.rivals enable row level security;
alter table bt_growth.rival_gaps enable row level security;
alter table bt_growth.rival_reports enable row level security;
revoke all on bt_growth.rivals,bt_growth.rival_gaps,bt_growth.rival_reports from public,anon,authenticated;

-- Lo que Google da de una página en los seis idiomas (ventana móvil de 28 días; solo búsquedas con nombre) y visitas propias desde buscadores.
create function bt_growth.page_google(p_page text) returns jsonb language sql stable set search_path to '' as $f$
 with g as (select result->'gsc' v from bt_growth.runs where state='ok' and jsonb_typeof(result->'gsc'->'queries')='array' order by slot desc limit 1),
 q as (select distinct on (z.q->'keys') (z.q->>'impressions')::numeric i,(z.q->>'clicks')::numeric c,(z.q->>'position')::numeric p from g,
  lateral (select value q from jsonb_array_elements(g.v->'queries') union all select value from jsonb_array_elements(coalesce(nullif(g.v->'priorityQueries','null'::jsonb),'[]'::jsonb))) z
  where regexp_replace(replace(z.q->'keys'->>1,'https://beditours.com',''),'^/(en|fr|pt|it|de)(/|$)','/')=p_page order by z.q->'keys')
 select jsonb_build_object('page',p_page,'end',(select v->>'endDate' from g),'site',(select (v->'totals'->>'impressions')::numeric from g),
  'impressions',coalesce(sum(i),0),'clicks',coalesce(sum(c),0),'position',round(sum(p*i)/nullif(sum(i),0),1),
  'visits',(select coalesce(sum(h.visits),0) from bt_growth.hits h where h.page=p_page and h.channel in ('google','bing','search') and h.day>(now() at time zone 'America/Santo_Domingo')::date-28)) from q
$f$;
revoke all on function bt_growth.page_google(text) from public,anon,authenticated;

-- Al marcar un cambio como hecho se guarda solo el punto de partida.
create function bt_growth.rival_baseline() returns trigger language plpgsql set search_path to '' as $f$
begin
 if new.state='hecha' and new.page is not null and new.before is null then new.before:=bt_growth.page_google(new.page);end if;
 return new;
end $f$;
revoke all on function bt_growth.rival_baseline() from public,anon,authenticated;
create trigger rival_baseline before insert or update on bt_growth.rival_gaps for each row execute function bt_growth.rival_baseline();

-- A partir de 31 días (ventanas que no se solapan) compara la página con el conjunto de la web, para no atribuirle lo que subió todo.
-- Con menos de 30 impresiones espera; a los 90 días lo cierra sin datos. Es una asociación, no una prueba de causa.
create function bt_growth.rival_measure() returns integer language plpgsql set search_path to '' as $f$
declare g bt_growth.rival_gaps; a jsonb; r numeric; n int:=0; enough boolean;
begin
 for g in select * from bt_growth.rival_gaps where state='hecha' and page is not null and verdict is null and done<now()-interval '31 days' loop
  a:=bt_growth.page_google(g.page);
  if a->>'end' is null or (a->>'end')::date<g.done::date+28 then continue;end if;
  enough:=(a->>'impressions')::numeric+coalesce((g.before->>'impressions')::numeric,0)>=30;
  if not enough and g.done>now()-interval '90 days' then continue;end if;
  r:=(((a->>'impressions')::numeric+5)/(coalesce((g.before->>'impressions')::numeric,0)+5))/(((a->>'site')::numeric+5)/(coalesce((g.before->>'site')::numeric,0)+5));
  update bt_growth.rival_gaps set after=a,measured=current_date,verdict=case when not enough then 'sin-datos' when r>=1.3 then 'funciono' when r<=0.7 then 'empeoro' else 'igual' end where code=g.code;
  n:=n+1;
 end loop;
 return n;
end $f$;
revoke all on function bt_growth.rival_measure() from public,anon,authenticated;

-- Qué tipo de cambio funciona, y qué búsquedas faltan por investigar (primero las nunca vistas y con más demanda).
create view bt_growth.rival_lessons with (security_invoker=true) as
 select change,count(*) filter(where verdict='funciono') worked,count(*) filter(where verdict='igual') same,count(*) filter(where verdict='empeoro') worse,
  count(*) filter(where verdict='sin-datos') no_data,count(*) filter(where verdict is null) waiting,array_remove(array_agg(lesson order by measured desc),null) lessons
 from bt_growth.rival_gaps where state='hecha' group by change;
create view bt_growth.rival_queue with (security_invoker=true) as
 select t.query,t.topic,t.google_searches_max,t.bing_searches,t.question,max(r.day) last_day,count(distinct r.day) times
 from bt_growth.topic_demand t left join bt_growth.rivals r on r.query=lower(t.query) where t.topic is not null
 group by 1,2,3,4,5 order by max(r.day) nulls first,t.google_searches_max desc nulls last,t.bing_searches desc nulls last;
revoke all on bt_growth.rival_lessons,bt_growth.rival_queue from public,anon,authenticated;

-- La llama la tarea semanal cuando ya guardó resultados y huecos. Un aviso por día.
create function bt_growth.rival_report(p_summary text) returns text language plpgsql set search_path to '' as $f$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 if not exists(select from bt_growth.rivals where day=d) then raise exception 'Faltan los resultados de hoy' using errcode='22023';end if;
 insert into bt_growth.rival_reports as r(day,summary) values(d,trim(p_summary)) on conflict(day) do update set summary=excluded.summary,made=now() where r.sent is null;
 if not found then return 'ya enviado hoy';end if;
 perform bt_growth.rival_measure();
 delete from bt_growth.rivals where day<d-180;
 perform bt_notify.wake('rivals');
 return 'en camino';
end $f$;
revoke all on function bt_growth.rival_report(text) from public,anon,authenticated;

create function public.bt_notify_rivals(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare d date; b date;
begin
 if p->>'op'='sent' then update bt_growth.rival_reports set sent=now() where day=(p->>'day')::date and sent is null;return 'true'::jsonb;end if;
 if p->>'op'='due' then select day into d from bt_growth.rival_reports where sent is null and made>now()-interval '20 hours' order by day desc limit 1;if d is null then return null;end if;
 elsif p->>'op'='read' then select max(day) into d from bt_growth.rival_reports;
 else raise exception 'Acción no válida' using errcode='22023';end if;
 select max(day) into b from bt_growth.rivals where day<d;
 return jsonb_build_object('day',d,'summary',(select summary from bt_growth.rival_reports where day=d),
  'queries',(select count(distinct query) from bt_growth.rivals where day=d),
  'own',(select count(distinct query) from bt_growth.rivals where day=d and domain='beditours.com'),
  'rivals',(select coalesce(jsonb_agg(z order by z.queries desc,z.best,z.domain),'[]') from (select domain,min(kind) kind,count(distinct query) queries,min(rank) best from bt_growth.rivals where day=d and domain<>'beditours.com' group by domain order by 3 desc,4,1 limit 8) z),
  'fresh',(select coalesce(jsonb_agg(domain),'[]') from (select domain from bt_growth.rivals n where b is not null and day=d and domain<>'beditours.com' and not exists(select from bt_growth.rivals o where o.day=b and o.domain=n.domain) group by domain order by min(rank),domain limit 5) z),
  'gaps',(select coalesce(jsonb_agg(jsonb_build_object('query',query,'action',action,'level',level,'page',page) order by l,made,code),'[]') from (select *,array_position(array['alta','media','baja'],level) l from bt_growth.rival_gaps where state='pendiente' and kind<>'oferta' order by l,made,code limit 6) z),
  'offers',(select coalesce(jsonb_agg(jsonb_build_object('action',action) order by code),'[]') from (select * from bt_growth.rival_gaps where state='pendiente' and kind='oferta' order by code limit 3) z),
  'done',(select coalesce(jsonb_agg(jsonb_build_object('action',action,'page',page) order by done desc),'[]') from (select * from bt_growth.rival_gaps where state='hecha' and done>now()-interval '30 days' order by done desc limit 5) z),
  'learned',(select coalesce(jsonb_agg(jsonb_build_object('action',action,'verdict',verdict,'lesson',lesson) order by measured desc),'[]') from (select * from bt_growth.rival_gaps where verdict is not null order by measured desc limit 4) z),
  'waiting',(select count(*) from bt_growth.rival_gaps where state='hecha' and page is not null and verdict is null));
end $f$;
revoke all on function public.bt_notify_rivals(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_rivals(jsonb) to service_role;

-- Si Telegram falla, se repite cada 10 minutos. Mismo Cron de siempre.
do $m$
declare f text:=pg_get_functiondef('bt_notify.recover()'::regprocedure); a text:='perform bt_notify.wake(''health'');end if;';
begin
 if position(a in f)=0 or position('''rivals''' in f)>0 then raise exception 'recover cambió';end if;
 execute replace(f,a,a||$x$
 if exists(select from bt_growth.rival_reports where sent is null and made>now()-interval '20 hours')
  and not exists(select from bt_notify.calls where kind='rivals' and made>now()-interval '10 minutes') then perform bt_notify.wake('rivals');end if;$x$);
end $m$;
