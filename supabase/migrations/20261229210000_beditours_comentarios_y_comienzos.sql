-- Avisos de comentarios y prueba de dos comienzos de video (orden del propietario, 29-dic-2026).
-- El permiso de Meta deja contar comentarios, no leer su texto: el aviso dice dónde hay uno nuevo y da el enlace.
create table bt_social.comentarios(red text not null check(red in('instagram','facebook','tiktok')),enlace text not null,n integer not null,visto timestamptz not null default now(),primary key(red,enlace));
alter table bt_social.comentarios enable row level security;
revoke all on bt_social.comentarios from public,anon,authenticated;

create function public.beditour_social_comments(p_ticket uuid,p_items jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare h int:=extract(hour from now() at time zone 'America/Santo_Domingo');r record;base text[];viejo int;lineas text:='';total int:=0;q int:=0;k text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if not exists(select from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes') then return null;end if;
 if h not between 7 and 22 then return '{"noche":true}';end if;
 -- Un aviso que Telegram no recibió se repite.
 for r in select kind,text from bt_notify.rate_notices where text like '💬 %' and sent is null and day=(now() at time zone 'America/Santo_Domingo')::date and made<now()-interval '10 minutes' loop perform bt_notify.owner_notice(r.kind,r.text);end loop;
 select coalesce(array_agg(distinct red),'{}') into base from bt_social.comentarios;
 for r in
  select red,enlace,max(n) n,max(titulo) titulo,max(fecha) fecha from (
   select x->>'red' red,x->>'enlace' enlace,(x->>'n')::int n,left(regexp_replace(coalesce(x->>'titulo',''),'\s+',' ','g'),60) titulo,(x->>'fecha')::timestamptz fecha
    from jsonb_array_elements(case when jsonb_typeof(p_items)='array' then p_items else '[]' end) x where x->>'red' in('instagram','facebook') and x->>'n' ~ '^\d{1,7}$' and x->>'enlace' ~ '^https://www\.(instagram|facebook)\.com/[^\s]{1,300}$'
   union all select 'tiktok',p.enlace,p.comentarios::int,left(regexp_replace(p.texto,'\s+',' ','g'),60),p.creado from bt_social.tiktok_posts p where p.tipo='publicar' and p.enlace is not null and p.comentarios is not null) z
  group by 1,2 order by max(fecha) desc nulls last loop
  select c.n into viejo from bt_social.comentarios c where c.red=r.red and c.enlace=r.enlace;
  -- La primera vez que se mira una red solo se toma nota; después, una publicación reciente empieza en cero.
  if viejo is null then viejo:=case when r.red=any(base) and r.fecha>now()-interval '7 days' then 0 else r.n end;end if;
  insert into bt_social.comentarios(red,enlace,n) values(r.red,r.enlace,r.n) on conflict(red,enlace) do update set n=excluded.n,visto=now();
  if r.n>viejo then total:=total+r.n-viejo;q:=q+1;
   if q<=8 then lineas:=lineas||E'\n\n'||case r.red when 'tiktok' then 'TikTok' else initcap(r.red) end||': '||(r.n-viejo)||case when r.n-viejo=1 then ' nuevo' else ' nuevos' end||coalesce(' en «'||nullif(r.titulo,'')||'…»','')||E'\n'||r.enlace;end if;
  end if;
 end loop;
 if total>0 then k:='redes:'||left(md5('comentarios:'||clock_timestamp()),12);
  perform bt_notify.owner_notice(k,'💬 '||case when total=1 then 'TIENES 1 COMENTARIO NUEVO' else 'TIENES '||total||' COMENTARIOS NUEVOS' end||lineas||E'\n\nToca el enlace para leerlo y contestar. Si es una respuesta tuya, no hagas nada.');end if;
 return jsonb_build_object('nuevos',total);
end $f$;
revoke all on function public.beditour_social_comments(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_comments(uuid,jsonb) to service_role;

-- Dos comienzos: «pregunta» (el de siempre) y «dato». Se comparan las vistas de cada red contra lo normal en esa red, y los segundos vistos en Instagram.
alter table bt_social.media add column comienzo text check(comienzo in('pregunta','dato'));
alter table bt_social.post_metrics add column segundos numeric;
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;
select pg_temp.cambia('public.beditour_social_video(uuid,text,jsonb)',array['digest,origin,state,rights,automatic)','''generated_reel'',''ready'',true,true)'],
 array['digest,origin,state,rights,automatic,comienzo)','''generated_reel'',''ready'',true,true,case when p_data->>''gancho'' in(''pregunta'',''dato'') then p_data->>''gancho'' end)']);
select pg_temp.cambia('public.beditour_social_editorial(uuid,text,jsonb)',array['shares,saves,availability)','30)) on conflict do nothing'],array['shares,saves,availability,segundos)','30),(p_result->>''segundos'')::numeric) on conflict do nothing']);
create function bt_social.comienzos() returns table(comienzo text,videos bigint,indice numeric,segundos numeric) language sql stable set search_path to '' as $f$
 with r as (
  select m.comienzo,d.media_id,d.platform red,x.v::numeric vistas,x.segundos from bt_social.drafts d join bt_social.media m on m.id=d.media_id and m.comienzo is not null
   cross join lateral(select coalesce(p.views,p.reach) v,p.segundos from bt_social.post_metrics p where p.draft_id=d.id and coalesce(p.views,p.reach) is not null order by p.slot desc limit 1) x
   where d.state='published' and d.clase='video' and d.published_at<now()-interval '2 days'
  union all select m.comienzo,p.media_id,'tiktok',p.vistas,null from bt_social.tiktok_posts p join bt_social.media m on m.id=p.media_id and m.comienzo is not null where p.tipo='publicar' and p.vistas is not null and p.creado<now()-interval '2 days'),
 n as (select red,avg(vistas) media from r group by red)
 select r.comienzo,count(distinct r.media_id),round(avg((r.vistas+5)/(n.media+5)),2),round(avg(r.segundos),1) from r join n using(red) group by 1 $f$;
create function bt_social.comienzos_texto() returns text language sql stable set search_path to '' as $f$
 with c as (select * from bt_social.comienzos()),p as (select * from c where comienzo='pregunta'),d as (select * from c where comienzo='dato')
 select case when not exists(select from c) then null
  when coalesce((select videos from p),0)<10 or coalesce((select videos from d),0)<10 then E'\n\n🎬 Prueba de comienzos: van '||coalesce((select videos from p),0)||' videos que empiezan con pregunta y '||coalesce((select videos from d),0)||' con un dato. Hacen falta 10 de cada uno para comparar.'
  else (select E'\n\n🎬 Prueba de comienzos: '||case when abs(p.indice-d.indice)<.15 then 'los dos funcionan casi igual.' when p.indice>d.indice then 'van mejor los que empiezan con una pregunta.' else 'van mejor los que empiezan con un dato.' end
   ||case when p.segundos is not null and d.segundos is not null then ' En Instagram los miran '||replace(p.segundos::text,'.',',')||' segundos con pregunta y '||replace(d.segundos::text,'.',',')||' con dato.' else '' end from p,d) end $f$;
revoke all on function bt_social.comienzos(),bt_social.comienzos_texto() from public,anon,authenticated;
select pg_temp.cambia('bt_social.resumen_texto(date)',array['  ||case when (select count(*) from r)<10'],array['  ||coalesce(bt_social.comienzos_texto(),'''')
  ||case when (select count(*) from r)<10']);
