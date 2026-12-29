-- Las redes aprenden de sus resultados (orden del propietario, 29-dic-2026). Cada semana compara cada excursión con lo esperado:
-- vistas y reacciones, visitas a la web que llegan de redes y, con más peso, reservas de clientes que dicen venir de Facebook, Instagram o TikTok.
-- El resultado (de 0,7 a 2) multiplica al interés de búsqueda. Con pocos datos se queda cerca de 1: no decide por casualidad.
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;

create table bt_social.aprendizaje(semana date not null,clave text not null,piezas int not null,redes numeric not null,visitas numeric not null,reservas int not null,pagadas int not null,factor numeric not null,primary key(semana,clave));
alter table bt_social.aprendizaje enable row level security;
revoke all on bt_social.aprendizaje from public,anon,authenticated;
alter table bt_social.tiktok_posts add column medido timestamptz,add column vistas bigint,add column gustas bigint,add column comentarios bigint,add column compartidos bigint;

create function bt_social.clave(p_tour text,p_ruta text) returns text language sql immutable set search_path to '' as $f$
 select case when p_tour='General' then p_ruta else p_tour end $f$;
-- Cada foto y video publicado con su última medida, en las tres redes.
create function bt_social.resultados(p_desde timestamptz,p_hasta timestamptz default now()) returns table(clave text,red text,clase text,idioma text,publicado timestamptz,vistas bigint,gustas bigint,otras bigint) language sql stable set search_path to '' as $f$
 select bt_social.clave(d.tour,d.source_path),d.platform,d.clase,d.language,d.published_at,coalesce(m.views,m.reach),coalesce(m.likes,0),coalesce(m.comments,0)+coalesce(m.shares,0)+coalesce(m.saves,0)
 from bt_social.drafts d cross join lateral(select * from bt_social.post_metrics x where x.draft_id=d.id and coalesce(x.views,x.reach) is not null order by x.slot desc limit 1) m
 where d.state='published' and d.clase in('foto','video') and d.published_at between p_desde and p_hasta
 union all
 select bt_social.clave(d.tour,d.source_path),'tiktok',d.clase,d.language,p.creado,p.vistas,coalesce(p.gustas,0),coalesce(p.comentarios,0)+coalesce(p.compartidos,0)
 from bt_social.tiktok_posts p cross join lateral(select * from bt_social.drafts x where x.media_id=p.media_id and x.clase in('foto','video') order by x.platform desc limit 1) d
 where p.tipo='publicar' and p.vistas is not null and p.creado between p_desde and p_hasta $f$;

create function bt_social.aprender() returns integer language plpgsql set search_path to '' as $f$
declare lunes date:=date_trunc('week',now() at time zone 'America/Santo_Domingo')::date;filas integer;
begin
 insert into bt_social.aprendizaje(semana,clave,piezas,redes,visitas,reservas,pagadas,factor)
 with temas as (select distinct bt_social.clave(tour,route) clave,tour,route from bt_social.editorial_topics where enabled),
 r as (select x.*,x.vistas+5*x.gustas+15*x.otras puntos from bt_social.resultados(now()-interval '60 days',now()-interval '2 days') x),
 md as (select red,clase,percentile_cont(.5) within group(order by puntos) med from r group by 1,2),
 rd as (select r.clave,count(*) n,sum(least(3,(r.puntos+10)/(md.med+10))) s from r join md using(red,clase) group by 1),
 -- Personas que llegan de redes a la página de esa excursión; empezar o enviar una reserva pesa más.
 vs as (select t.clave,coalesce(sum(h.people_visits+4*h.people_starts+10*h.people_submits),0) v from temas t left join bt_growth.hits h on h.channel='social' and h.day>current_date-60 and (h.page=t.route or h.page like t.route||'-desde-%') group by 1),
 rv as (select b.excursion clave,count(*) n,count(*) filter(where o.received>0) p from public.beditour_reservations b join bt_notify.orders o on o.id=b.id
  where b.found_via in('facebook','instagram','tiktok') and o.stage<>'cancelled' and b.customer_name<>'Prueba Controlada' and b.created_at>now()-interval '90 days' group by 1),
 j as (select t.clave,coalesce(rd.n,0) n,(coalesce(rd.s,0)+6)/(coalesce(rd.n,0)+6) redes,vs.v,coalesce(rv.n,0) rn,coalesce(rv.p,0) rp from (select distinct clave from temas) t join vs using(clave) left join rd using(clave) left join rv using(clave)),
 k as (select j.*,least(3,(v+20)/(n*(select sum(v) from j)/greatest(1,(select sum(n) from j))+20)) visitas from j)
 select lunes,clave,n,round(redes::numeric,2),round(visitas::numeric,2),rn,rp,round(greatest(.7,least(2,(sqrt(redes)*sqrt(visitas))*(1+least(.8,.2*rn+.2*rp))))::numeric,2) from k
 on conflict(semana,clave) do update set piezas=excluded.piezas,redes=excluded.redes,visitas=excluded.visitas,reservas=excluded.reservas,pagadas=excluded.pagadas,factor=excluded.factor;
 get diagnostics filas=row_count;delete from bt_social.aprendizaje where semana<lunes-370;return filas;
end $f$;
create function bt_social.factor(p_clave text) returns numeric language sql stable set search_path to '' as $f$
 select coalesce((select a.factor from bt_social.aprendizaje a where a.clave=p_clave and a.semana>current_date-21 order by a.semana desc limit 1),1) $f$;
-- Para los videos: un solo número por excursión (búsquedas x resultados). No enseña vistas ni reservas.
create function bt_social.prioridades() returns jsonb language sql stable set search_path to '' as $f$
 select jsonb_object_agg(clave,p) from (select bt_social.clave(tour,route) clave,max(round(bt_social.demanda(code)*bt_social.factor(bt_social.clave(tour,route)),1)) p from bt_social.editorial_topics where enabled group by 1) x $f$;

select pg_temp.cambia('bt_social.tema_del_dia(date)',array['order by bt_social.demanda(t.code)*least('],array['order by bt_social.demanda(t.code)*bt_social.factor(bt_social.clave(t.tour,t.route))*least(']);
-- Medir más: primero lo que nunca se midió; lo de la última semana cada día y lo anterior una vez por semana.
select pg_temp.cambia('public.beditour_social_editorial(uuid,text,jsonb)',array['pm.slot>now()-interval ''18 hours'') order by published_at desc limit 5)'],
 array['pm.slot>now()-case when d0.published_at>now()-interval ''8 days'' then interval ''18 hours'' else interval ''6 days'' end) order by exists(select from bt_social.post_metrics pm where pm.draft_id=d0.id),published_at desc limit 4)']);

-- TikTok: Buffer da las medidas de cada publicación. Una por hora como mucho.
select pg_temp.cambia('public.beditour_tiktok(jsonb)',array['  elsif v.estado=''listo'' then','  if v.estado not in(''trabajando'',''enviado'') then'],array['  elsif v.estado=''publicado'' and v.tipo=''publicar'' then
   return jsonb_build_object(''ok'',true,''tipo'',''medir'',''post'',v.post);
  elsif v.estado=''listo'' then','  if v.estado=''publicado'' and p->>''estado''=''medido'' then
   update bt_social.tiktok_posts set boleto=null,medido=now(),vistas=coalesce((p->''resultado''->>''views'')::numeric::bigint,vistas),gustas=coalesce((p->''resultado''->>''likes'')::numeric::bigint,gustas),comentarios=coalesce((p->''resultado''->>''comments'')::numeric::bigint,comentarios),compartidos=coalesce((p->''resultado''->>''shares'')::numeric::bigint,compartidos) where id=v.id;
   return ''{"ok":true}'';
  end if;
  if v.estado not in(''trabajando'',''enviado'') then']);
create function bt_social.tiktok_medir() returns void language plpgsql set search_path to '' as $f$
declare n bigint;
begin
 select id into n from bt_social.tiktok_posts where tipo='publicar' and estado='publicado' and post is not null and creado between now()-interval '60 days' and now()-interval '3 hours'
  and (medido is null or medido<now()-case when creado>now()-interval '8 days' then interval '18 hours' else interval '6 days' end) order by medido nulls first,creado desc limit 1;
 if n is not null then update bt_social.tiktok_posts set medido=now() where id=n;perform bt_social.tiktok_llamar(n);end if;
end $f$;
select pg_temp.cambia('bt_social.plan()',array['   return bt_social.plan_dia(day_rd);'],array['   begin perform bt_social.tiktok_medir();
    if not exists(select from bt_social.aprendizaje where semana=date_trunc(''week'',day_rd)::date) then perform bt_social.aprender();end if;
   exception when others then raise warning ''aprender: %'',sqlerrm;end;
   return bt_social.plan_dia(day_rd);']);
revoke all on function bt_social.clave(text,text),bt_social.resultados(timestamptz,timestamptz),bt_social.aprender(),bt_social.factor(text),bt_social.prioridades(),bt_social.tiktok_medir() from public,anon,authenticated;
