-- Lo ejecuta cada lunes la tarea semanal de guías; el resultado se guarda tal cual en scripts/video/demanda.json.
-- «prioridad» junta búsquedas y resultados propios en un solo número por excursión (bt_social.aprender, cada lunes).
-- Nivel de 1 a 5 (5 = 100.000 búsquedas al mes o más; Bing cuenta por 10). Sin cifras propias de la web.
select jsonb_build_object('fecha',current_date,'frases',jsonb_object_agg(query,n order by n desc,query),'prioridad',bt_social.prioridades()) from (
 select query,round(log(greatest(coalesce(google_searches_max,0),coalesce(bing_searches,0)*10)::numeric),1) n from bt_growth.topic_demand
 where topic is not null and greatest(coalesce(google_searches_max,0),coalesce(bing_searches,0)*10)>=100 and query !~* 'hotel|resort|flight|vuelo|uber|caribe tours|soul') q;
