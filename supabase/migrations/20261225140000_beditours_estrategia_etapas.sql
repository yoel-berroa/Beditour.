-- Estrategia del propietario: primero los huecos, después de frente. La etapa sale de los datos de Google, no de una fecha.
-- Grande: frase general o nombre de destino a secas. Concreta: la que dice qué quiere hacer el viajero.
create function bt_growth.query_scope(q text,p_max int default null) returns text language sql immutable set search_path to '' as $f$
 select case when coalesce(p_max,0)>=100000
  or s ~ '^(the )?(best |top |mejores )?(excursions?|excursiones|tours?|attractions|activities|actividades|things to do|what to do|que hacer|que ver)( (in|en|from|desde|de))? (punta cana|bavaro|dominican republic|republica dominicana)( dominican republic)?$'
  or s ~ '^(punta cana|bavaro|dominican republic|republica dominicana) (excursions?|excursiones|tours?|attractions|activities|things to do)$'
  or s ~ '^(isla |la isla )?(saona|catalina|samana|bayahibe|punta cana|santo domingo|bavaro)( island| bay)?( dominican republic| republica dominicana)?$'
  then 'grande' else 'concreta' end
 from (select trim(regexp_replace(translate(lower(q),'áéíóúñü','aeiounu'),'[^a-z0-9]+',' ','g')) s) z
$f$;
revoke all on function bt_growth.query_scope(text,int) from public,anon,authenticated;

-- 1 Huecos · 2 Subiendo (10 frases en la primera página y 100 clics en 28 días) · 3 De frente (30 y 500). Solo frases con 10 impresiones o más.
create function bt_growth.seo_phase() returns jsonb language sql stable set search_path to '' as $f$
 with g as (select result->'gsc' v from bt_growth.runs where state='ok' and jsonb_typeof(result->'gsc'->'queries')='array' order by slot desc limit 1),
 t as (select coalesce((select (v->'totals'->>'clicks')::numeric from g),0) clicks,(select v->>'endDate' from g) until,
  (select count(distinct z.q->'keys'->>0) from g,lateral (select value q from jsonb_array_elements(g.v->'queries') union all select value from jsonb_array_elements(coalesce(nullif(g.v->'priorityQueries','null'::jsonb),'[]'::jsonb))) z
   where (z.q->>'impressions')::numeric>=10 and (z.q->>'position')::numeric<=10 and z.q->'keys'->>0 !~* 'beditour') first_page),
 p as (select *,case when first_page>=30 and clicks>=500 then 3 when first_page>=10 and clicks>=100 then 2 else 1 end phase from t)
 select jsonb_build_object('phase',phase,'clicks',clicks,'first_page',first_page,'until',until,
  'need_clicks',case phase when 1 then 100 when 2 then 500 end,'need_first_page',case phase when 1 then 10 when 2 then 30 end) from p
$f$;
revoke all on function bt_growth.seo_phase() from public,anon,authenticated;

-- La cola pone delante las concretas en las etapas 1 y 2; en la 3 manda solo la demanda.
create or replace view bt_growth.rival_queue with (security_invoker=true) as
 select t.query,t.topic,t.google_searches_max,t.bing_searches,t.question,max(r.day) last_day,count(distinct r.day) times,bt_growth.query_scope(t.query,t.google_searches_max) scope
 from bt_growth.topic_demand t left join bt_growth.rivals r on r.query=lower(t.query) where t.topic is not null
 group by 1,2,3,4,5
 order by (bt_growth.query_scope(t.query,t.google_searches_max)='grande' and (select (bt_growth.seo_phase()->>'phase')::int)<3),max(r.day) nulls first,t.google_searches_max desc nulls last,t.bing_searches desc nulls last;
revoke all on bt_growth.rival_queue from public,anon,authenticated;

do $m$
declare f text:=pg_get_functiondef('public.bt_notify_rivals(jsonb)'::regprocedure); a text:='return jsonb_build_object(''day'',d,';
begin
 if position(a in f)=0 or position('seo_phase' in f)>0 then raise exception 'bt_notify_rivals cambió';end if;
 execute replace(f,a,a||'''phase'',bt_growth.seo_phase(),');
end $m$;
