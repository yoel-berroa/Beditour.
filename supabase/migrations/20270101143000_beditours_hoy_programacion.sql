-- beditours.com/hoy sigue la programación: primero la excursión del día (la que más piezas lleva publicadas hoy) y después las de los días anteriores.
-- Antes mandaba el último video, así que de día enseñaba una excursión vieja hasta las 7:30 p. m. Solo cuenta lo ya publicado: hasta la historia de las 8:00 sigue la del día anterior.
create or replace function public.beditour_hoy() returns jsonb language sql stable security definer set search_path to '' as $function$
 with d as (select source_path ruta,(published_at at time zone 'America/Santo_Domingo')::date dia,count(*) piezas,max(published_at) cuando,bool_or(clase='video') video from bt_social.drafts
   where state='published' and clase is not null and source_path ~ '^/[a-z0-9-]+$' and published_at>now()-interval '3 days' group by 1,2),
  u as (select distinct on (ruta) * from d order by ruta,dia desc),
  t as (select * from u order by dia desc,piezas desc,cuando desc limit 3)
 select coalesce(jsonb_agg(jsonb_build_object('ruta',ruta,'video',video) order by dia desc,piezas desc,cuando desc),'[]'::jsonb) from t $function$;
