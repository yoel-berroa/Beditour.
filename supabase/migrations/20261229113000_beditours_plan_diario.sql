-- Plan diario de redes (orden del propietario, 29-dic-2026). Hora RD: historia 8:00, foto 12:30, video 19:30 e historia 20:30, todos los días.
-- Temas por lo más buscado (Bing y Google). A Telegram solo va lo del estado de WhatsApp y los fallos. YouTube queda aparte.
alter table bt_social.drafts add column clase text check(clase in('foto','video','historia1','historia2'));
alter table bt_social.runs add column solo boolean not null default false;
alter table bt_social.creative_jobs drop constraint creative_jobs_format_check;
alter table bt_social.creative_jobs add constraint creative_jobs_format_check check(format in('graphic','reel','story'));
alter table bt_social.editorial_topics add column demanda text;
update bt_social.drafts set clase=case when fingerprint like 'animado:%' then 'video' else 'foto' end where fingerprint like 'animado:%' or fingerprint ~ '^(facebook|instagram):[0-9]{4}-[0-9]{2}-[0-9]{2}$';
update bt_social.editorial_topics t set demanda=x.d from (values('saona','saona'),('vip','saona|snorkel'),('catalina','catalina'),('samana','saman|whale|ballena|waterfall|levantado'),('city','santo domingo|colonial'),
 ('buggy','buggy|atv'),('buggyvip','buggy|atv'),('polaris','buggy|atv'),('delfines','dolphin|delf|golfinho'),('private','privat|privad|yacht'),('barco','yacht|boat|barco'),('catamaran','catamaran|catamar[aá]n'),
 ('family','things to do|que hacer|attractions|famil|kids|niñ'),('faq','safe|segur|weather|clima|time to'),('pickup','leave the resort|uber|transfer|bayah'),('park','attractions|adventure|water park'),
 ('zipline','zip'),('caballo','horse|caballo'),('sacred','cenote|cave|hoyo azul'),('jetski','jet ?ski')) x(c,d) where t.code=x.c;

create function bt_social.hora(p_clase text) returns time language sql immutable set search_path to '' as $f$
 select case p_clase when 'historia1' then time '08:00' when 'foto' then time '12:30' when 'video' then time '19:30' when 'historia2' then time '20:30' end $f$;
-- Los boletos de publicación caen en turnos exactos de 10 minutos; los de prueba no.
create function bt_social.turno(p timestamptz) returns boolean language sql immutable set search_path to '' as $f$
 select p=date_bin('10 minutes',p,timestamptz '2026-01-01 00:00:00+00') $f$;
-- «Video de las 7:30 p. m.» para los avisos.
create function bt_social.pieza(p_clase text,p_at timestamptz) returns text language sql stable set search_path to '' as $f$
 select case p_clase when 'foto' then 'Foto' when 'video' then 'Video' when 'historia1' then 'Historia' when 'historia2' then 'Historia' else 'Publicación' end
  ||case when extract(hour from p_at at time zone 'America/Santo_Domingo') in(1,13) then ' de la ' else ' de las ' end||to_char(p_at at time zone 'America/Santo_Domingo','FMHH12:MI')
  ||case when extract(hour from p_at at time zone 'America/Santo_Domingo')<12 then ' a. m.' else ' p. m.' end $f$;
-- De 1 (sin datos) a 5 (100.000 búsquedas al mes o más). Bing se multiplica por 10 para compararlo con Google.
create function bt_social.demanda(p_topic text) returns numeric language sql stable set search_path to '' as $f$
 select coalesce((select max(log(greatest(coalesce(q.google_searches_max,0),coalesce(q.bing_searches,0)*10,coalesce(q.google_impressions,0)*10,10)::numeric))
  from bt_growth.topic_demand q join bt_social.editorial_topics t on t.code=p_topic where t.demanda is not null and q.query ~* t.demanda),1) $f$;
-- Lo más buscado sale más a menudo; los demás temas también tienen su turno. Nunca el mismo tema dos veces en un día.
create function bt_social.tema_del_dia(p_day date) returns text language sql stable set search_path to '' as $f$
 select t.code from bt_social.editorial_topics t where t.enabled and not exists(select from bt_social.drafts d where d.clase is not null and d.state not in('rejected','revision') and (d.target_at at time zone 'America/Santo_Domingo')::date=p_day and (d.topic_code=t.code or d.source_path=t.route))
 order by bt_social.demanda(t.code)*least(30,greatest(0,p_day-coalesce((select max((d.target_at at time zone 'America/Santo_Domingo')::date) from bt_social.drafts d where (d.topic_code=t.code or d.source_path=t.route) and d.clase is not null and d.state not in('rejected','revision') and d.target_at<(p_day+1)::timestamp at time zone 'America/Santo_Domingo'),p_day-30))) desc,
  abs(hashtext(t.code||p_day::text)::bigint) limit 1 $f$;

create function bt_social.plan_dia(p_day date) returns integer language plpgsql set search_path to '' as $f$
declare c text;p text;t bt_social.editorial_topics%rowtype;v bt_social.drafts%rowtype;ln text;at_ts timestamptz;k text;d uuid;ds jsonb;cap text;n integer:=0;m integer;par boolean:=mod(p_day-date '2026-12-20',2)=0;
begin
 foreach c in array array['foto','historia1','historia2'] loop
  at_ts:=(p_day+bt_social.hora(c)) at time zone 'America/Santo_Domingo';
  continue when now()>at_ts+interval '1 hour' or exists(select from bt_social.drafts x where x.clase=c and x.platform in('facebook','instagram') and (x.target_at at time zone 'America/Santo_Domingo')::date=p_day);
  ln:=case when par=(c<>'historia1') then 'es' else 'en' end;t:=null;
  if c='historia2' then -- acompaña al video de esa noche
   select * into v from bt_social.drafts x where x.clase='video' and x.state in('approved','processing','publishing','published') and (x.target_at at time zone 'America/Santo_Domingo')::date=p_day limit 1;
   if found then ln:=v.language;select * into t from bt_social.editorial_topics e where e.enabled and e.route=v.source_path and not exists(select from bt_social.drafts x where x.clase in('foto','historia1') and x.topic_code=e.code and (x.target_at at time zone 'America/Santo_Domingo')::date=p_day);end if;
  end if;
  if t.code is null then select * into t from bt_social.editorial_topics where code=bt_social.tema_del_dia(p_day);end if;
  continue when t.code is null;
  ds:=case when ln='es' then t.es else t.en end;k:=t.code||':'||p_day||':'||ln||':'||c;
  foreach p in array array['facebook','instagram'] loop
   d:=gen_random_uuid();
   cap:=(ds->>'caption')||case when ln='es' then E'\nReserva en Beditours.com'||case when p='instagram' and c='foto' then ' (enlace en la biografía)' else '' end||E' o escríbenos por WhatsApp: +1 829 977 2410.\n'
     else E'\nBook at Beditours.com'||case when p='instagram' and c='foto' then ' (link in bio)' else '' end||E' or message us on WhatsApp: +1 829 977 2410.\n' end||(ds->>'tags')||' #Beditours';
   if p='facebook' and c='foto' then cap:=cap||E'\nhttps://beditours.com'||t.route||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post='||d;end if;
   insert into bt_social.drafts(id,platform,language,tour,source_path,caption,target_at,fingerprint,topic_code,creative_key,clase,state,approved_at)
    values(d,p,ln,t.tour,t.route,cap,at_ts,case when c='foto' then p||':'||p_day else c||':'||p_day||':'||p end,t.code,k,c,case when c='foto' then 'pending' else 'approved' end,case when c='foto' then null else now() end) on conflict do nothing;
   get diagnostics m=row_count;n:=n+m;
   if m>0 then insert into bt_social.creative_jobs(job_key,topic,language,format) values(k,t.code,ln,case when c='foto' then 'graphic' else 'story' end) on conflict do nothing;end if;
  end loop;
 end loop;
 return n;
end $f$;

create or replace function bt_social.dispatch() returns text language plpgsql set search_path to '' as $f$
declare slot_at timestamptz:=date_bin('10 minutes',now(),timestamptz '2026-01-01 00:00:00+00');t uuid:=gen_random_uuid();toca boolean;
begin
 if not pg_try_advisory_xact_lock(19261227) then return 'busy';end if;
 if (select paused from bt_social.config) then return 'paused';end if;
 if pg_database_size(current_database())>400000000 then return 'storage_limit';end if;
 update bt_social.runs set state='error',ticket=null,finished=now(),result=jsonb_build_object('error','timeout') where state in ('queued','running') and started<now()-interval '5 minutes';
 if exists(select from bt_social.runs where state in ('queued','running')) or exists(select from bt_social.runs where slot=slot_at) then return 'skip';end if;
 -- Hay algo a su hora: ese turno solo publica. Si no, una vez por hora prepara lo siguiente.
 toca:=exists(select from bt_social.drafts d join bt_social.media m on m.id=d.media_id where d.platform in('facebook','instagram') and m.state='ready' and m.rights and d.attempts<6 and d.target_at between now()-interval '2 hours' and now()
  and (d.state in('approved','processing') or (d.state='pending' and d.clase='foto')));
 if not toca and (extract(minute from now())<10 or exists(select from bt_social.runs where slot>=date_trunc('hour',now()) and not solo and bt_social.turno(slot))) then return 'skip';end if;
 insert into bt_social.runs(slot,ticket,state,solo) values(slot_at,t,'queued',toca);
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/social-cycle',headers:=jsonb_build_object('Content-Type','application/json','Authorization',(select substring(prosrc from 'Bearer [A-Za-z0-9_.-]+') from pg_catalog.pg_proc where oid='bt_social.test_dispatch()'::regprocedure)),body:=jsonb_build_object('ticket',t,'solo',toca),timeout_milliseconds:=110000);
 return case when toca then 'publicar' else 'queued' end;
 exception when others then return 'error';
end $f$;

-- Lo que el propietario sube a su estado de WhatsApp, el mismo día: las dos historias a su hora y el video desde las 8.
create function public.beditour_social_whatsapp(p_ticket uuid) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if not exists(select from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes' and bt_social.turno(slot)) then return null;end if;
 return (select jsonb_build_object('id',m.id,'path',m.path,'mime',m.mime,'pieza',bt_social.pieza(d.clase,d.target_at),'clase',d.clase,'caption',d.caption,'publicado',d.state='published')
  from bt_social.drafts d join bt_social.media m on m.id=d.media_id
  where d.platform='instagram' and d.clase in('video','historia1','historia2') and d.state not in('rejected','revision') and m.state='ready' and m.sent_at is null and m.path ~ '^[0-9a-f-]{36}\.(mp4|jpg)$'
   and (d.target_at at time zone 'America/Santo_Domingo')::date=(now() at time zone 'America/Santo_Domingo')::date
   and case when d.clase='video' then (now() at time zone 'America/Santo_Domingo')::time>='08:00' else d.target_at<=now() end
  order by (d.clase='video'),d.target_at limit 1);
end $f$;
revoke all on function public.beditour_social_whatsapp(uuid) from public,anon,authenticated;
grant execute on function public.beditour_social_whatsapp(uuid) to service_role;

do $patch$
declare d text;
begin
 -- plan(): cada día, no martes, jueves y sábado.
 d:=pg_get_functiondef('bt_social.plan()'::regprocedure);
 d:=regexp_replace(d,'   if not exists\(select from bt_social\.drafts where topic_code is not null.*?   return 0;\n end if;',E'   return bt_social.plan_dia(day_rd);\n end if;');
 if d not like '%plan_dia%' or d like '%editorial_plan%' then raise exception 'plan';end if;execute d;
end $patch$;

create function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;

select pg_temp.cambia('public.beditour_social_qa_due(uuid)',array['r.slot<>date_trunc(''hour'',r.slot)'],array['r.solo or not bt_social.turno(r.slot)']);
select pg_temp.cambia('public.beditour_social_delivery(uuid,text,jsonb)',array[
 'r.slot<>date_trunc(''hour'',r.slot)',
 'not exists(select from bt_social.drafts z where z.platform=d0.platform and z.state=''published'' and z.fingerprint not like ''boton:%'' and z.published_at>now()-interval ''18 hours'')',
 'and (d0.media_id is null or (x.state=''ready'' and x.rights))',
 '''language'',d.language,',
 ' k:=(p_result->>''id'')::uuid;'],array[
 'not bt_social.turno(r.slot)',
 'not exists(select from bt_social.drafts z where z.platform=d0.platform and z.state=''published'' and z.fingerprint not like ''boton:%'' and z.clase is not distinct from d0.clase and z.published_at>now()-interval ''12 hours'')',
 'and ((d0.media_id is null and d0.clase is null) or (x.state=''ready'' and x.rights)) and (d0.clase is null or d0.clase not like ''historia%'' or d0.target_at>now()-interval ''3 hours'')',
 '''language'',d.language,''clase'',d.clase,',
 ' k:=(p_result->>''id'')::uuid;
 -- Instagram terminó de procesar dentro del mismo turno: sigue sin esperar al siguiente.
 if p_action=''resume'' then
  update bt_social.delivery_claims set claimed_at=now() where draft_id=k and run_slot=r.slot;
  update bt_social.drafts q set state=''publishing'' where q.id=k and q.state=''processing'' and exists(select from bt_social.delivery_claims x where x.draft_id=k and x.run_slot=r.slot);
  return to_jsonb(found);
 end if;']);
select pg_temp.cambia('public.beditour_social_editorial(uuid,text,jsonb)',array[
 'r.slot<>date_trunc(''hour'',r.slot)','(x.format=''graphic'' or exists','provider_id is not null and published_at'],array[
 'not bt_social.turno(r.slot)','(x.format<>''reel'' or exists','provider_id is not null and coalesce(clase,'''') not like ''historia%'' and published_at']);
select pg_temp.cambia('public.beditour_social_video(uuid,text,jsonb)',array[
 'interval ''6 days''',
 'extract(isodow from d) not in (1,3,5) or (d=hoy and (now() at time zone ''America/Santo_Domingo'')::time>''20:00'')',
 'and (z.fingerprint like ''animado:%'' or z.fingerprint ~ ''^(facebook|instagram):'')',
 '-- Primer lunes, miércoles o viernes sin otra publicación prevista.','time ''16:00''','fingerprint,state,approved_at)',''':''||p,''approved'',now())',''' por la tarde'''],array[
 'interval ''3 days''',
 '(d=hoy and (now() at time zone ''America/Santo_Domingo'')::time>''20:30'')',
 'and z.clase=''video''',
 '-- Un video cada día: el primer día que no tenga.','time ''19:30''','fingerprint,state,approved_at,clase)',''':''||p,''approved'',now(),''video'')',''' a las 7:30 de la noche''']);
-- Las historias no van a TikTok: Buffer no las admite.
select pg_temp.cambia('bt_social.tiktok_al_publicar()',array['if (select activo from bt_social.tiktok_config) then'],array['if coalesce(new.clase,'''') not like ''historia%'' and (select activo from bt_social.tiktok_config) then']);
select pg_temp.cambia('bt_social.tiktok_seguir()',array[
 'E''⚠️ TIKTOK: una publicación no salió\n\n''||','not between 7 and 21','estado in(''enviado'',''listo'') and creado<now()-interval ''6 hours'''],array[
 'E''⚠️ NO SE PUDO SUBIR A TIKTOK\n\n''||coalesce((select bt_social.pieza(q.clase,q.target_at)||to_char(q.target_at at time zone ''America/Santo_Domingo'','' (DD/MM)'')||E''\n'' from bt_social.drafts q where q.media_id=v.media_id order by q.target_at limit 1),'''')||','not between 7 and 22','estado in(''enviado'',''listo'') and creado<now()-interval ''3 hours''']);
-- La foto diaria de Facebook ya lleva el botón de reservar: la tarjeta extra de los días de video sobra.
drop trigger if exists bt_video_button on bt_social.drafts;

create or replace function bt_social.failures() returns table(key text,title text,networks text[],target timestamptz,reason text,ids uuid[]) language sql stable set search_path to '' as $f$
 with c as (select * from bt_social.config where id=1), late as (
  select d.*,m.filename,m.rights,j.state job_state,j.error job_error,
   coalesce(d.clase||':'||(d.target_at at time zone 'America/Santo_Domingo')::date||coalesce(':'||d.media_id,''),nullif(d.topic_code,'')||':'||d.target_at::text,case when d.fingerprint like 'boton:%' then d.fingerprint end,d.media_id::text,d.id::text) k,
   d.fingerprint not like 'boton:%' and exists(select from bt_social.drafts z where z.platform=d.platform and z.state='published' and z.fingerprint not like 'boton:%' and z.clase is not distinct from d.clase and z.published_at>now()-interval '12 hours') waiting
  from bt_social.drafts d cross join c left join bt_social.media m on m.id=d.media_id left join bt_social.creative_jobs j on j.job_key=d.creative_key
  where d.platform in ('facebook','instagram') and (case d.platform when 'facebook' then c.fb else c.ig end) and d.published_at is null
   and d.target_at between now()-interval '7 days' and now() and d.target_at>='2026-12-29' and coalesce(m.state,'ready') not in ('excluded','deleted')
   and (d.state='review' or (d.state in ('pending','approved','processing','publishing') and d.target_at<now()-case when d.clase is null then interval '3 hours' else interval '1 hour' end and not c.paused and c.mode<>'evaluation' and (c.mode='autonomous' or d.state<>'pending')))
 )
 select l.k,
  max(case when l.fingerprint like 'boton:%' then 'Publicación con el botón de reservar · '||l.tour
   else case when l.clase is not null then bt_social.pieza(l.clase,l.target_at)||' · ' else '' end
    ||coalesce('«'||(select t.es->>'title' from bt_social.editorial_topics t where t.code=l.topic_code)||'»',l.filename,'Publicación de '||l.tour||': '||left(l.caption,70)) end),
  -- TikTok recibe la foto o el video cuando sale en Instagram o Facebook: si no salió en ninguna, tampoco allí.
  array_agg(distinct initcap(l.platform))||case when bool_or(l.clase in('foto','video')) and min(l.target_at)<now()-interval '1 hour' and exists(select from bt_social.tiktok_config where activo) and not exists(select from bt_social.drafts o where o.state='published' and o.clase=max(l.clase) and (o.target_at at time zone 'America/Santo_Domingo')::date=(min(l.target_at) at time zone 'America/Santo_Domingo')::date) then array['TikTok'] else '{}' end,
  min(l.target_at),
  max(coalesce(bt_social.failure_reason(l.last_error,case when l.media_id is null then case l.job_state when 'error' then coalesce(l.job_error,'error') end end),
   case when l.attempts>=6 then 'Se intentó 6 veces y la red no la aceptó.'
    when l.media_id is null and l.creative_key is not null then 'El programa no llegó a crear la imagen o el video a tiempo.'
    when l.media_id is null and l.platform='instagram' then 'No tiene foto ni video, y Instagram no publica sin uno.'
    when l.media_id is not null and l.rights is not true then 'La foto o el video no tiene permiso para publicarse.'
    when not (select authorized from c) then 'La publicación automática no está autorizada. Se activa en el menú de redes del bot.'
    when not exists(select from bt_social.connections x where x.platform='facebook' and x.observed>now()-interval '24 hours' and x.result->'token_debug'->>'status'='valid') then 'La conexión con Facebook e Instagram no está respondiendo o venció.'
    when l.waiting then 'Esperaba turno, porque hacía poco había salido otra igual.'
    else 'No salió a su hora y el sistema no registró el motivo.' end)),
  array_agg(l.id)
 from late l where l.state='review' or not l.waiting or l.target_at<now()-interval '24 hours' group by l.k
 union all
 -- Cada día: dos historias, una foto y un video. Avisa si algo ni siquiera se preparó.
 select 'dia:'||g.d||':'||q.clase,bt_social.pieza(q.clase,q.a),
  (select array_remove(array[case when fb then 'Facebook' end,case when ig then 'Instagram' end,case when q.clase in('foto','video') and exists(select from bt_social.tiktok_config where activo) then 'TikTok' end],null) from c),q.a,
  case when q.clase='video' then 'No había ningún video preparado para ese día.' else 'El programa no preparó la publicación de ese día.' end,'{}'::uuid[]
 from (select x::date d from generate_series(greatest(date '2026-12-30',(now() at time zone 'America/Santo_Domingo')::date-1),(now() at time zone 'America/Santo_Domingo')::date,interval '1 day') x) g cross join c
  cross join lateral(select z clase,(g.d+bt_social.hora(z)) at time zone 'America/Santo_Domingo' a from unnest(array['historia1','foto','video','historia2']) z) q
 where not c.paused and c.mode<>'evaluation' and now()>=q.a+interval '1 hour'
  and not exists(select from bt_social.drafts d where d.platform in ('facebook','instagram') and d.clase=q.clase and (d.target_at at time zone 'America/Santo_Domingo')::date=g.d and (d.state<>'rejected' or d.last_error is null))
 union all
 select 'programa:'||(now() at time zone 'America/Santo_Domingo')::date,'Programa de publicaciones',(select array_remove(array[case when fb then 'Facebook' end,case when ig then 'Instagram' end],null) from c),now(),
  'El programa que publica en las redes lleva más de 4 horas sin trabajar bien.','{}'::uuid[]
 from c where not c.paused and not exists(select from bt_social.runs r where r.finished>now()-interval '4 hours' and r.state in ('ok','partial') and not r.result ? 'error');
$f$;
create or replace function bt_social.failure_text(title text,networks text[],target timestamptz,reason text,key text) returns text language sql stable set search_path to '' as $f$
 select case when key like 'programa:%' then E'⚠️ REDES: el programa está parado\n\n'||reason||E'\nMientras siga así no saldrán publicaciones en '||array_to_string(networks,' ni en ')||'.'
  else '⚠️ NO SE PUDO SUBIR A '||upper(array_to_string(networks,', '))||E'\n\n'||title||E'\nDebía salir: '||to_char(target at time zone 'America/Santo_Domingo','DD/MM/YYYY HH12:MI AM')||E'\n\nMotivo: '||reason end
  ||E'\n\nPara arreglarlo, pásale este mensaje a Claude.' $f$;
-- La clave incluye las redes: si después falla otra red, también avisa.
select pg_temp.cambia('bt_social.failure_notice()',array['not between 7 and 21','left(md5(f.key),12)'],array['not between 7 and 22','left(md5(f.key||array_to_string(f.networks,'','')),12)']);

revoke all on function bt_social.hora(text),bt_social.turno(timestamptz),bt_social.pieza(text,timestamptz),bt_social.demanda(text),bt_social.tema_del_dia(date),bt_social.plan_dia(date) from public,anon,authenticated;

-- Lo que ya estaba preparado pasa al horario nuevo, un video por día desde hoy y sin repetir excursión seguida (ayer salió el buggy).
update bt_social.drafts set target_at=timestamptz '2026-12-29 12:30-04' where clase='foto' and state='pending' and target_at=timestamptz '2026-12-29 16:00-04';
update bt_social.drafts set target_at=case media_id when 'ae2b1039-cd6f-4b87-801a-af37146ae69e' then timestamptz '2026-12-29 19:30-04' when 'e9ccef8b-3ed4-4809-87ea-1b72b686e3e0' then timestamptz '2026-12-30 19:30-04' else timestamptz '2026-12-31 19:30-04' end
 where state='approved' and media_id in('ae2b1039-cd6f-4b87-801a-af37146ae69e','e9ccef8b-3ed4-4809-87ea-1b72b686e3e0','b8d7afee-9821-444e-a4ee-e25b14081fd7');
update bt_social.media set sent_at=null where state='ready' and id in('ae2b1039-cd6f-4b87-801a-af37146ae69e','e9ccef8b-3ed4-4809-87ea-1b72b686e3e0','b8d7afee-9821-444e-a4ee-e25b14081fd7');
-- El mismo trabajo Cron, ahora cada 10 minutos: casi siempre no hace nada; publica a la hora exacta y prepara una vez por hora.
do $c$ begin if exists(select from pg_catalog.pg_namespace where nspname='cron') then perform cron.schedule('beditours-social','*/10 * * * *','select bt_social.dispatch()');end if;end $c$;
