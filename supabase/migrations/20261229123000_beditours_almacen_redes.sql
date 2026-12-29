-- Almacén de fotos y videos de redes sin fallos de subida (orden del propietario, 29-dic-2026).
-- 1 GB gratis en Supabase: freno en 250 MB (decisión del propietario), 300 con los archivos que él suba, y aviso a 200. Nada se borra mientras una red lo necesite; lo fallido no se queda para siempre.
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;

-- El archivo está guardado y completo.
create function bt_social.archivo_ok(p_media uuid) returns boolean language sql stable set search_path to '' as $f$
 select exists(select from bt_social.media m join storage.objects o on o.bucket_id='beditours-originals' and o.name=m.path where m.id=p_media and (o.metadata->>'size')::bigint=m.bytes) $f$;

create or replace function public.beditour_social_cleanup(p_ticket uuid,p_action text,p_ids uuid[] default null,p_path text default null) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare salida jsonb;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if not exists(select from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes') then return null;end if;
 if p_action='take' then
  update bt_social.media m set state='deleted',rights=false,automatic=false where m.state in('ready','excluded')
   and not exists(select from bt_social.drafts d left join bt_social.media c on c.id=d.media_id where (d.media_id=m.id or c.parent_media_id=m.id) and (d.state in('publishing','processing')
    or (m.state='ready' or m.origin='owner') and (d.platform in('facebook','instagram') and d.state in('pending','approved','review') and d.target_at>now()-interval '8 days'
     or d.platform='tiktok' and d.state in('pending','approved') and m.sent_at is null and m.created_at>now()-interval '7 days')))
   -- TikTok lee el archivo por su cuenta: se guarda hasta que lo tenga, y tres días si falló, para poder repetirlo.
   and not exists(select from bt_social.tiktok_posts p where p.media_id=m.id and p.tipo='publicar' and (p.estado in('listo','trabajando') and p.creado>now()-interval '1 day' or m.state='ready' and p.estado in('error','cancelado','revisar') and p.creado>now()-interval '3 days'))
   and case when m.state='excluded' and m.origin<>'owner' then true else
    coalesce((select max(d.published_at) from bt_social.drafts d left join bt_social.media c on c.id=d.media_id where d.media_id=m.id or c.parent_media_id=m.id)<now()-interval '2 hours',
     m.origin<>'owner' and (m.sent_at is not null or m.created_at<now()-interval '7 days')) end;
  select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'path',x.path)),'[]'::jsonb) into salida from (
   (select id,path from bt_social.media where state='deleted' and purged_at is null order by created_at limit 20)
   union all -- restos sin dueño: subidas a medias y borrados que no llegaron a completarse
   (select null::uuid,o.name from storage.objects o where o.bucket_id='beditours-originals' and o.created_at<now()-interval '1 day' and o.name ~ '^(qa-)?[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov)$'
     and not exists(select from bt_social.media m where m.path=o.name and (m.state<>'deleted' or m.purged_at is null)) order by o.created_at limit 20)) x;
  return salida;
 elsif p_action='done' then
  update bt_social.media m set purged_at=now() where m.id=any(p_ids) and m.state='deleted' and not exists(select from storage.objects o where o.bucket_id='beditours-originals' and o.name=m.path);
  return '{"ok":true}'::jsonb;
 elsif p_action='sent' then
  update bt_social.media set sent_at=now() where path=p_path and origin<>'owner';
  return '{"ok":true}'::jsonb;
 end if;
 return null;
end $f$;

-- Más sitio, y hasta cuatro intentos para crear una imagen (antes dos).
select pg_temp.cambia('public.beditour_social_editorial(uuid,text,jsonb)',array['>190000000','>145000000','>200000000','>150000000','x.attempts<2'],array['>290000000','>250000000','>300000000','>258000000','x.attempts<4']);
select pg_temp.cambia('bt_social.reserve_media(jsonb)',array['>200000000','200 MB / 200 archivos'],array['>300000000','300 MB / 200 archivos']);
-- Un video solo entra en la cola si quedó guardado entero; si no, se vuelve a bajar en el turno siguiente.
select pg_temp.cambia('public.beditour_social_video(uuid,text,jsonb)',array['  if exists(select from bt_social.drafts where fingerprint like ''animado:''||(p_data->>''id'')||'':%'') then return null;end if;'],
 array['  if exists(select from bt_social.drafts where fingerprint like ''animado:''||(p_data->>''id'')||'':%'') then return null;end if;
  if not exists(select from storage.objects o where o.bucket_id=''beditours-originals'' and o.name=k||''.mp4'' and (o.metadata->>''size'')::bigint=(p_data->>''bytes'')::bigint) then raise exception ''Video incompleto'';end if;
  if (select coalesce(sum(bytes),0) from bt_social.media where state<>''deleted'')+(p_data->>''bytes'')::bigint>270000000 then raise exception ''Almacén lleno'';end if;']);
-- Un fallo antes de publicar se puede repetir sin riesgo de salir doble: vuelve a la cola, con contenedor nuevo.
select pg_temp.cambia('public.beditour_social_delivery(uuid,text,jsonb)',array['container_id=coalesce(container,container_id)'],array['container_id=case when p_result->>''reset''=''true'' then null else coalesce(container,container_id) end']);
select pg_temp.cambia('bt_social.tiktok_seguir()',array['intentos<2','creado>now()-interval ''30 minutes'''],array['intentos<4','creado>now()-interval ''50 minutes''']);

-- Avisa ANTES de que falle: archivo de las próximas 24 horas que falta, mañana sin video, o poco espacio. Las imágenes rotas se vuelven a crear solas.
create function bt_social.almacen_revisar() returns integer language plpgsql set search_path to '' as $f$
declare r record;k text;n integer:=0;hoy date:=(now() at time zone 'America/Santo_Domingo')::date;h numeric:=extract(hour from now() at time zone 'America/Santo_Domingo');usado bigint;
begin
 for r in select distinct m.id,d.creative_key from bt_social.drafts d join bt_social.media m on m.id=d.media_id where d.creative_key is not null and d.state in('pending','approved') and d.container_id is null and m.state='ready' and m.origin<>'owner' and d.target_at between now() and now()+interval '24 hours' and not bt_social.archivo_ok(m.id)
   and not exists(select from bt_social.drafts x where x.media_id=m.id and x.state not in('pending','approved')) loop
  update bt_social.drafts set media_id=null where media_id=r.id;
  update bt_social.media set state='deleted',rights=false,automatic=false where id=r.id;
  update bt_social.creative_jobs set id=gen_random_uuid(),state='queued',attempts=0,media_id=null,run_slot=null,error=null where job_key=r.creative_key;
 end loop;
 if h not between 7 and 22 then return 0;end if;
 select coalesce(sum((metadata->>'size')::bigint),0) into usado from storage.objects where bucket_id='beditours-originals';
 for r in
  select 'archivo:'||m.id c,bt_social.pieza(d.clase,min(d.target_at))||to_char(min(d.target_at) at time zone 'America/Santo_Domingo',' (DD/MM)')||': el archivo no está bien guardado. Todavía hay tiempo de arreglarlo.' t
   from bt_social.drafts d join bt_social.media m on m.id=d.media_id where d.state in('pending','approved') and m.state='ready' and d.platform in('facebook','instagram') and d.target_at between now() and now()+interval '24 hours' and not bt_social.archivo_ok(m.id) group by m.id,d.clase
  union all select 'manana:'||hoy,'Mañana todavía no hay video preparado.' where h>=15 and not exists(select from bt_social.drafts d where d.clase='video' and d.state<>'rejected' and (d.target_at at time zone 'America/Santo_Domingo')::date=hoy+1)
  union all select 'espacio:'||date_trunc('week',hoy)::date,'El espacio de fotos y videos se está llenando: '||usado/1000000||' de 250 MB.' where usado>200000000
 -- Meta pide al dueño renovar el permiso cada cierto tiempo: aviso dos semanas antes, una vez por semana.
  union all select 'permiso:'||date_trunc('week',hoy)::date,'El permiso de Facebook e Instagram hay que renovarlo antes del '||to_char(to_timestamp((x.result->'token_debug'->>'data_access_expires_at')::bigint) at time zone 'America/Santo_Domingo','DD/MM/YYYY')||'. Si vence, dejarían de salir las publicaciones.'
   from bt_social.connections x where x.platform='facebook' and (x.result->'token_debug'->>'data_access_expires_at')::bigint between 1 and extract(epoch from now()+interval '14 days')
 loop
  k:='redes:'||left(md5('almacen:'||r.c),12);
  continue when exists(select from bt_notify.rate_notices q where q.kind=k and (q.sent is not null or q.made>now()-interval '50 minutes'));
  perform bt_notify.owner_notice(k,E'⚠️ REDES: aviso antes de que falle\n\n'||r.t||E'\n\nPara arreglarlo, pásale este mensaje a Claude.');n:=n+1;
 end loop;
 return n;
end $f$;
-- Se revisa al empezar cada turno; un fallo de la revisión nunca frena las publicaciones.
select pg_temp.cambia('bt_social.plan()',array['   return bt_social.plan_dia(day_rd);'],array['   begin perform bt_social.almacen_revisar();exception when others then raise warning ''almacen: %'',sqlerrm;end;
   return bt_social.plan_dia(day_rd);']);
revoke all on function bt_social.archivo_ok(uuid),bt_social.almacen_revisar() from public,anon,authenticated;
