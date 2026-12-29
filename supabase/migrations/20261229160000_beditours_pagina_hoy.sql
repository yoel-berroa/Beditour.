-- Página beditours.com/hoy para el enlace del perfil de Instagram y TikTok (aprobada por el propietario, 29-dic-2026).
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;
-- Lo último publicado: solo la página de cada excursión y si fue video. Lo lee la función Edge «hoy».
create function public.beditour_hoy() returns jsonb language sql stable security definer set search_path to '' as $f$
 select coalesce(jsonb_agg(jsonb_build_object('ruta',ruta,'video',video) order by video desc,cuando desc),'[]'::jsonb) from (
  select source_path ruta,bool_or(clase='video') video,max(published_at) cuando from bt_social.drafts
  where state='published' and clase is not null and source_path ~ '^/[a-z0-9-]+$' and published_at>now()-case when clase='video' then interval '3 days' else interval '30 hours' end
  group by 1 order by 2 desc,3 desc limit 3) x $f$;
revoke all on function public.beditour_hoy() from public,anon,authenticated;
grant execute on function public.beditour_hoy() to service_role;
-- La página nueva entra en las estadísticas de visitas.
select pg_temp.cambia('bt_growth.hit(jsonb)',array['(''/'',''/delfines-funtastic-punta-cana'''],array['(''/'',''/hoy-instagram'',''/hoy-tiktok'',''/delfines-funtastic-punta-cana''']);
-- Quien toca una excursión en /hoy cuenta para esa excursión: vista desde redes, aunque ya hubiera entrado hoy a la web.
select pg_temp.cambia('bt_social.aprender()',array['sum(h.people_visits+4*h.people_starts'],array['sum(greatest(h.people_visits,h.views)+4*h.people_starts']);
-- Entre dos publicaciones iguales bastan 3 horas: una foto atrasada que salió a las 8:10 no puede bloquear la de las 12:30.
select pg_temp.cambia('public.beditour_social_delivery(uuid,text,jsonb)',array['z.published_at>now()-interval ''12 hours'')'],array['z.published_at>now()-interval ''3 hours'')']);
select pg_temp.cambia('bt_social.failures()',array['z.published_at>now()-interval ''12 hours'') waiting'],array['z.published_at>now()-interval ''3 hours'') waiting']);
-- El resumen del lunes dice de qué perfil llegó la gente.
select pg_temp.cambia('bt_social.resumen_texto(date)',array[$q$  ||E'\n💵 Reservas que dicen venir de redes: '$q$],array[$q$  ||coalesce(E'\n📲 Desde el enlace del perfil: '||(select string_agg(initcap(replace(page,'/hoy-',''))||' '||n,', ' order by n desc) from (select page,sum(people_visits+loose_visits) n from bt_growth.hits where page like '/hoy-%' and day>=p_lunes-7 and day<p_lunes group by 1 having sum(people_visits+loose_visits)>0) x),'')
  ||E'\n💵 Reservas que dicen venir de redes: '$q$]);
