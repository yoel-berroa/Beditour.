-- Resumen de redes por Telegram cada lunes desde las 9:00 (pedido por el propietario, 29-dic-2026). Lo hace la base de datos, sin gastar créditos.
create function bt_social.resumen_texto(p_lunes date) returns text language sql stable set search_path to '' as $f$
 with w as (select (p_lunes-7)::timestamp at time zone 'America/Santo_Domingo' a,p_lunes::timestamp at time zone 'America/Santo_Domingo' b),
 nom as (select distinct on(bt_social.clave(tour,route)) bt_social.clave(tour,route) clave,case when tour='General' then es->>'title' else tour end n from bt_social.editorial_topics order by 1,code),
 r as (select x.*,coalesce(nom.n,'Consejos de viaje') nombre from w cross join lateral bt_social.resultados(w.a,w.b-interval '1 second') x left join nom using(clave)),
 redes as (select string_agg(initcap(q.red)||': '||q.v||' vistas en '||q.n||case when q.n=1 then ' publicación' else ' publicaciones' end,E'\n' order by q.v desc) t from (select red,sum(vistas) v,count(*) n from r group by red) q),
 mejor as (select initcap(clase)||' de '||nombre||' en '||initcap(red)||': '||vistas||' vistas'||case when gustas>0 then ' y '||gustas||' me gusta' else '' end t from r where vistas>0 order by vistas+5*gustas+15*otras desc limit 1),
 vis as (select coalesce(sum(people_visits) filter(where day>=p_lunes-7),0) ahora,coalesce(sum(people_visits) filter(where day<p_lunes-7),0) antes from bt_growth.hits where channel='social' and day>=p_lunes-14 and day<p_lunes),
 res as (select count(*) n,count(*) filter(where o.received>0) p,string_agg(distinct initcap(b.found_via),', ') de from w,public.beditour_reservations b join bt_notify.orders o on o.id=b.id where b.found_via in('facebook','instagram','tiktok') and o.stage<>'cancelled' and b.customer_name<>'Prueba Controlada' and b.created_at>=w.a and b.created_at<w.b),
 ap as (select nom.n,a.factor from bt_social.aprendizaje a join nom using(clave) where a.semana=p_lunes)
 select replace(E'📊 TUS REDES, SEMANA DEL '||to_char(p_lunes-7,'DD/MM')||' AL '||to_char(p_lunes-1,'DD/MM')||E'\n\n'||coalesce((select t from redes),'Todavía no hay vistas que contar.')
  ||coalesce(E'\n\n🏆 Lo mejor\n'||(select t from mejor),'')
  ||E'\n\n🌐 Visitas a la web desde redes: '||(select ahora||case when antes>0 then ' (la semana anterior, '||antes||')' else '' end from vis)
  ||E'\n💵 Reservas que dicen venir de redes: '||(select n||case when n>0 then ' ('||p||case when p=1 then ' pagada; ' else ' pagadas; ' end||de||')' else '' end from res)
  ||coalesce(E'\n\n⬆️ Saldrá más: '||(select string_agg(n,', ' order by factor desc) from (select * from ap where factor>=1.1 order by factor desc limit 3) x),'')
  ||coalesce(E'\n⬇️ Saldrá menos: '||(select string_agg(n,', ' order by factor) from (select * from ap where factor<=.9 order by factor limit 3) x),'')
  ||case when (select count(*) from r)<10 then E'\n\nAún son pocos datos: tómalo como una pista.' else '' end,'Tiktok','TikTok') $f$;
create function bt_social.resumen_semanal() returns boolean language plpgsql set search_path to '' as $f$
declare rd timestamp:=now() at time zone 'America/Santo_Domingo';k text:='redes:'||left(md5('resumen:'||(now() at time zone 'America/Santo_Domingo')::date),12);
begin
 -- Si Telegram falla, se repite a la hora siguiente, hasta las 9 de la noche.
 if extract(isodow from rd)<>1 or extract(hour from rd) not between 9 and 20 or exists(select from bt_notify.rate_notices q where q.kind=k and (q.sent is not null or q.made>now()-interval '50 minutes')) then return false;end if;
 perform bt_notify.owner_notice(k,bt_social.resumen_texto(rd::date));return true;
end $f$;
do $patch$ declare d text:=pg_get_functiondef('bt_social.plan()'::regprocedure);n text;begin
 n:=replace(d,'   return bt_social.plan_dia(day_rd);','   begin perform bt_social.resumen_semanal();exception when others then raise warning ''resumen: %'',sqlerrm;end;
   return bt_social.plan_dia(day_rd);');if n=d then raise exception 'plan';end if;execute n;end $patch$;
revoke all on function bt_social.resumen_texto(date),bt_social.resumen_semanal() from public,anon,authenticated;
