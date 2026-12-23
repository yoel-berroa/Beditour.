-- Demanda de búsqueda (Bing) junto a lo que ya trae visitas (Search Console). Frases agregadas, sin personas.
create table bt_growth.keywords(
 query text not null check(length(query)<=90), country text not null check(country ~ '^[a-z]{2}$'), lang text not null check(lang ~ '^[a-z]{2}$'),
 topic text not null, impressions int not null check(impressions>0), broad int, previous int, checked timestamptz not null default now(),
 primary key(query,country));
alter table bt_growth.keywords enable row level security;
revoke all on bt_growth.keywords from public,anon,authenticated;

create function public.bt_notify_keywords(p_rows jsonb) returns integer language plpgsql security definer set search_path to '' as $f$
declare n int;
begin
 if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows)>600 then raise exception 'Lista no válida' using errcode='22023';end if;
 insert into bt_growth.keywords as k(query,country,lang,topic,impressions,broad)
 select distinct on(x.query,x.country) x.query,x.country,x.lang,x.topic,x.impressions,x.broad
  from jsonb_to_recordset(p_rows) x(query text,country text,lang text,topic text,impressions int,broad int)
  where length(x.query)<=90 and x.impressions>0 order by x.query,x.country,x.impressions desc
 on conflict(query,country) do update set previous=k.impressions,impressions=excluded.impressions,broad=excluded.broad,topic=excluded.topic,lang=excluded.lang,checked=now();
 get diagnostics n=row_count;
 delete from bt_growth.keywords where checked<now()-interval '60 days';
 return n;
end $f$;
revoke all on function public.bt_notify_keywords(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_keywords(jsonb) to service_role;

-- Una sola lista para elegir tema: búsquedas en Bing (3 meses) y resultado propio en Google.
create view bt_growth.topic_demand with (security_invoker=true) as
 with g as (select lower(q->'keys'->>0) query,min(replace(q->'keys'->>1,'https://beditours.com','')) page,sum((q->>'impressions')::numeric)::int impressions,sum((q->>'clicks')::numeric)::int clicks,round(min((q->>'position')::numeric),1) position_best
   from (select result->'gsc' v from bt_growth.runs where state='ok' and jsonb_typeof(result->'gsc'->'queries')='array' order by slot desc limit 1) r,
   lateral (select value q from jsonb_array_elements(v->'queries') union select value from jsonb_array_elements(coalesce(nullif(v->'priorityQueries','null'),'[]'))) z group by 1),
 b as (select query,min(topic) topic,sum(impressions)::int searches,sum(previous)::int searches_previous,string_agg(country||':'||impressions,', ' order by impressions desc) by_country,max(checked)::date checked from bt_growth.keywords group by query)
 select coalesce(b.query,g.query) query,b.topic,b.searches bing_searches,b.searches_previous bing_previous,b.by_country,b.checked bing_checked,
  g.impressions google_impressions,g.clicks google_clicks,g.position_best google_position,g.page google_page
 from b full join g on g.query=b.query;
revoke all on bt_growth.topic_demand from public,anon,authenticated;

-- Lectura semanal con el Cron existente, antes del artículo de las 7:41; un intento al día si falla.
do $migration$
declare f text; a text:='perform bt_notify.wake(''health'');end if;';
begin
 f:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 if position(a in f)=0 or position('''keywords''' in f)>0 then raise exception 'recover changed; inspect before modifying';end if;
 execute replace(f,a,a||$x$
 if extract(hour from now() at time zone 'America/Santo_Domingo') between 4 and 21
  and not exists(select from bt_growth.keywords where checked>now()-interval '6 days')
  and not exists(select from bt_notify.calls where kind='keywords' and made>now()-interval '23 hours') then perform bt_notify.wake('keywords');end if;$x$);
end $migration$;
