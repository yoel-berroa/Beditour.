-- Beditours independent editorial engine. Reuses the existing hourly social ticket and SEO evidence.
alter table bt_social.media add column if not exists origin text not null default 'owner' check(origin in ('owner','generated_graphic','edited_photo','generated_reel'));
alter table bt_social.media add column if not exists parent_media_id uuid references bt_social.media(id);
alter table bt_social.drafts add column if not exists topic_code text;
alter table bt_social.drafts add column if not exists creative_key text;
create table if not exists bt_social.editorial_config(id integer primary key check(id=1),enabled boolean not null default false,graphic_verified boolean not null default false,reel_verified boolean not null default false);
insert into bt_social.editorial_config(id) values(1) on conflict do nothing;
create table if not exists bt_social.editorial_topics(
 code text primary key,tour text not null,route text not null,patterns text[] not null,
 es jsonb not null,en jsonb not null,enabled boolean not null default true
);
insert into bt_social.editorial_topics(code,tour,route,patterns,es,en) values
('saona','Isla Saona','/guia-saona-o-catalina',array['saona','puerto','recogida'],
 '{"title":"¿Saona o Catalina?","tips":["Compara las actividades incluidas.","Consulta la ruta de recogida.","Elige según el plan de tu grupo."],"caption":"¿Estás planeando una excursión a las islas? Compara las actividades, el punto de salida y las opciones para tu grupo antes de reservar.","tags":"#IslaSaona #IslaCatalina #RepublicaDominicana"}',
 '{"title":"Saona or Catalina?","tips":["Compare the included activities.","Check your pickup route.","Choose for your group’s plans."],"caption":"Planning an island excursion? Compare the activities, departure point and options for your group before booking.","tags":"#SaonaIsland #CatalinaIsland #DominicanRepublic"}'),
('catalina','Isla Catalina','/isla-catalina',array['catalina','snorkeling','romana'],
 '{"title":"Planifica tu día en Catalina","tips":["Consulta las opciones de snorkeling.","Pregunta qué incluye el equipo.","Confirma tu lugar de recogida."],"caption":"Si te interesa el snorkeling, consulta los detalles de Isla Catalina y prepara tu día con tiempo. Las condiciones pueden variar.","tags":"#IslaCatalina #Snorkeling #RepublicaDominicana"}',
 '{"title":"Plan your Catalina day","tips":["Explore the snorkeling options.","Check equipment inclusions.","Confirm your pickup location."],"caption":"Interested in snorkeling? Explore the Catalina Island excursion details and prepare for your day. Conditions can vary.","tags":"#CatalinaIsland #Snorkeling #DominicanRepublic"}'),
('family','General','/guia-excursiones-punta-cana-en-familia',array['familia','niño','edad'],
 '{"title":"Excursiones en familia","tips":["Compara opciones por edad.","Revisa el punto de recogida.","Elige actividades para tu grupo."],"caption":"Viajar con niños requiere planificación. Consulta las opciones de excursiones por edades y las condiciones de cada actividad antes de reservar.","tags":"#ViajesEnFamilia #PuntaCana #RepublicaDominicana"}',
 '{"title":"Family excursion checklist","tips":["Compare options by age.","Review the pickup location.","Choose activities for your group."],"caption":"Traveling with children takes planning. Check excursion options by age and activity details before you book.","tags":"#FamilyTravel #PuntaCana #DominicanRepublic"}'),
('pickup','General','/guia-recogida-punta-cana-bayahibe',array['recogida','hotel','traslado','puerto'],
 '{"title":"¿Desde dónde sale tu excursión?","tips":["Identifica tu hotel o dirección.","Distingue recogida y embarque.","Consulta las condiciones del traslado."],"caption":"El lugar de recogida y el sitio de embarque no siempre son el mismo. Consulta nuestra guía para planificar tu salida desde Punta Cana o Bayahíbe.","tags":"#PuntaCana #Bayahibe #ConsejosDeViaje"}',
 '{"title":"Where does your tour start?","tips":["Identify your hotel or address.","Separate pickup from departure.","Check transfer conditions."],"caption":"The pickup location and boat departure point are not always the same. Read our guide to plan a trip from Punta Cana or Bayahibe.","tags":"#PuntaCana #Bayahibe #TravelTips"}'),
('city','Santo Domingo','/guia-que-ver-en-santo-domingo',array['santo domingo','colonial','historia'],
 '{"title":"Descubre Santo Domingo","tips":["Explora la historia de la ciudad.","Consulta las paradas del itinerario.","Planifica tiempo para cada visita."],"caption":"¿Te interesa la historia de República Dominicana? Explora nuestra guía de Santo Domingo y consulta las opciones de excursión.","tags":"#SantoDomingo #ZonaColonial #RepublicaDominicana"}',
 '{"title":"Discover Santo Domingo","tips":["Explore the city’s history.","Check the itinerary stops.","Allow time for each visit."],"caption":"Interested in Dominican history? Discover our Santo Domingo guide and explore the excursion options.","tags":"#SantoDomingo #DominicanRepublic #TravelGuide"}'),
('samana','Samaná','/guia-samana-o-santo-domingo',array['samaná','samana','ballena','levantado','limón'],
 '{"title":"Ideas para visitar Samaná","tips":["Revisa la ruta de la excursión.","Consulta la temporada y condiciones.","No des por sentado un avistamiento."],"caption":"Samaná combina naturaleza y paisajes increíbles. Consulta los detalles vigentes de cada actividad y el itinerario; los avistamientos de fauna no están garantizados.","tags":"#Samana #Ecoturismo #RepublicaDominicana"}',
 '{"title":"Ideas for visiting Samaná","tips":["Review the excursion itinerary.","Check the season and conditions.","Wildlife sightings are not guaranteed."],"caption":"Samaná offers nature and beautiful scenery. Check the current activity details and itinerary; wildlife sightings are not guaranteed.","tags":"#Samana #NatureTravel #DominicanRepublic"}'),
('buggy','Buggy','/buggy',array['buggy','macao','cenote'],
 '{"title":"Prepárate para los Buggies","tips":["Consulta los turnos disponibles.","Revisa las indicaciones de seguridad.","Lleva ropa adecuada para el recorrido."],"caption":"¿Buscas una actividad diferente en Punta Cana? Conoce la excursión en buggies, revisa las opciones y las indicaciones de seguridad.","tags":"#Buggies #PuntaCana #Aventura"}',
 '{"title":"Get ready for buggies","tips":["Check the available time slots.","Read the safety instructions.","Wear suitable clothes for the trip."],"caption":"Looking for a different activity in Punta Cana? Explore the buggy excursion, options and safety instructions.","tags":"#BuggyTour #PuntaCana #Adventure"}'),
('private','Lancha privada','/lancha-privada',array['lancha','privada','grupo'],
 '{"title":"Planifica una lancha privada","tips":["Define la cantidad de pasajeros.","Elige la fecha deseada.","Solicita confirmación de disponibilidad."],"caption":"Organiza tu excursión privada con el grupo. Consulta los detalles y solicita confirmación de disponibilidad antes del anticipo.","tags":"#LanchaPrivada #ViajesEnGrupo #Beditours"}',
 '{"title":"Plan a private boat trip","tips":["Confirm your group size.","Choose your preferred date.","Request availability confirmation."],"caption":"Organize a private excursion with your group. Review the details and request availability confirmation before the deposit.","tags":"#PrivateBoat #GroupTravel #Beditours"}')
on conflict(code) do nothing;
create table if not exists bt_social.research_snapshots(
 slot timestamptz not null,topic text not null references bt_social.editorial_topics(code),evidence integer not null,
 sources jsonb not null,landing_sessions integer not null,post_sessions integer not null,
 registered integer not null,confirmed integer not null,score numeric not null,primary key(slot,topic)
);
create table if not exists bt_social.post_attribution(sid uuid primary key references bt_growth.sessions(sid) on delete cascade,draft_id uuid not null references bt_social.drafts(id),at timestamptz not null default now());
create table if not exists bt_social.post_metrics(draft_id uuid references bt_social.drafts(id),slot timestamptz,reach bigint,views bigint,interactions bigint,likes bigint,comments bigint,shares bigint,saves bigint,availability text not null,primary key(draft_id,slot));
create table if not exists bt_social.creative_jobs(
 job_key text primary key,id uuid unique not null default gen_random_uuid(),topic text not null references bt_social.editorial_topics(code),language text not null check(language in ('es','en')),format text not null check(format in ('graphic','reel')),
 state text not null default 'queued' check(state in ('queued','rendering','ready','error')),parent_media_id uuid references bt_social.media(id),media_id uuid references bt_social.media(id),
 attempts integer not null default 0,run_slot timestamptz,started_at timestamptz,finished_at timestamptz,error text,created_at timestamptz not null default now()
);
alter table bt_social.editorial_config enable row level security;alter table bt_social.editorial_topics enable row level security;alter table bt_social.research_snapshots enable row level security;alter table bt_social.post_attribution enable row level security;alter table bt_social.post_metrics enable row level security;alter table bt_social.creative_jobs enable row level security;
revoke all on bt_social.editorial_config,bt_social.editorial_topics,bt_social.research_snapshots,bt_social.post_attribution,bt_social.post_metrics,bt_social.creative_jobs from public,anon,authenticated;
create or replace function bt_social.creative_parent_guard() returns trigger language plpgsql set search_path='' as $$
begin
 if new.parent_media_id is not null and (new.rights or new.automatic) and not exists(select 1 from bt_social.media m where m.id=new.parent_media_id and m.state='ready' and m.rights and (not new.automatic or m.automatic)) then raise exception 'Derechos del original no vigentes';end if;
 return new;
end $$;
create trigger bt_social_creative_parent_guard before insert or update of rights,automatic,parent_media_id,state on bt_social.media for each row execute function bt_social.creative_parent_guard();
create or replace function bt_social.creative_parent_revoke() returns trigger language plpgsql set search_path='' as $$
begin
 if old.origin='owner' and (new.state<>'ready' or not new.rights or not new.automatic) and (old.state is distinct from new.state or old.rights is distinct from new.rights or old.automatic is distinct from new.automatic) then
   update bt_social.media set state='excluded',rights=false,automatic=false where parent_media_id=new.id and state='ready';
 end if;
 return new;
end $$;
create trigger bt_social_creative_parent_revoke after update of state,rights,automatic on bt_social.media for each row execute function bt_social.creative_parent_revoke();
-- Consent-respecting attribution: no new identifier; only existing first-party opted-in sessions that land on a published link.
create or replace function public.beditour_social_signal(p_session uuid,p_post uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from bt_growth.sessions s join bt_social.drafts d on d.id=p_post where s.sid=p_session and s.channel='social' and s.first_seen>=now()-interval '6 hours' and d.state='published' and d.published_at>=now()-interval '181 days' and s.landing=d.source_path) then return false;end if;
 insert into bt_social.post_attribution(sid,draft_id) values(p_session,p_post) on conflict(sid) do nothing;
 return true;
end $$;
revoke all on function public.beditour_social_signal(uuid,uuid) from public;
grant execute on function public.beditour_social_signal(uuid,uuid) to anon,authenticated;
create or replace function bt_social.research_refresh() returns integer language plpgsql set search_path='' as $$
declare sl timestamptz:=date_trunc('day',now())+(floor(extract(hour from now())/6)*interval '6 hours'); n integer;
begin
 if exists(select from bt_social.research_snapshots where slot=sl) then return 0;end if;
 insert into bt_social.research_snapshots(slot,topic,evidence,sources,landing_sessions,post_sessions,registered,confirmed,score)
 select sl,t.code,o.n,o.src,l.n,p.n,p.registered,p.confirmed,
 least(o.n,4)*0.5+least(l.n,50)*0.03+case when p.n>=20 then least(3,10.0*p.confirmed/nullif(p.n,0)) else 0 end
 from bt_social.editorial_topics t
 cross join lateral(select count(*)::integer n,coalesce(jsonb_agg(jsonb_build_object('kind',o.kind,'url',o.url,'topic',o.topic,'observed',o.observed)),'[]'::jsonb) src from (select * from bt_growth.observations o where o.observed>=current_date-14 and exists(select from unnest(t.patterns) term where lower(o.topic||' '||o.note) like '%'||lower(term)||'%') order by o.observed desc limit 12)o)o
 cross join lateral(select count(*)::integer n from bt_growth.sessions s where s.first_seen>now()-interval '30 days' and s.landing=t.route)l
 cross join lateral(select count(distinct a.sid)::integer n,count(distinct b.booking)::integer registered,count(distinct r.id) filter(where r.reservation_status in ('confirmed','completed'))::integer confirmed from bt_social.post_attribution a join bt_social.drafts d on d.id=a.draft_id left join bt_growth.attribution b on b.sid=a.sid left join public.beditour_reservations r on r.id=b.booking where d.topic_code=t.code and a.at>=now()-interval '30 days')p
 where t.enabled on conflict do nothing;
 get diagnostics n=row_count;
 delete from bt_social.research_snapshots where slot<now()-interval '60 days';
 return n;
end $$;
-- Add publication drafts and render tasks, unified by creative key; no separate scheduler.
create or replace function bt_social.editorial_plan(p_day date,p_topic text default null,p_language text default null,p_manual boolean default false)
returns integer language plpgsql set search_path='' as $$
declare t bt_social.editorial_topics%rowtype; ln text; p text; fmt text; k text; d uuid; cap text; design jsonb; next_at timestamptz; n integer:=0; add_n integer; first_cycle boolean; reel_ok boolean;
begin
 select reel_verified into reel_ok from bt_social.editorial_config;
 select * into t from bt_social.editorial_topics et where et.enabled and (p_topic is null or et.code=p_topic)
 order by case when exists(select from bt_social.drafts x where x.topic_code=et.code and x.target_at>now()-interval '14 days' and x.state not in ('rejected','revision')) then 1 else 0 end,
 coalesce((select rs.score from bt_social.research_snapshots rs where rs.topic=et.code order by slot desc limit 1),0) desc,abs(hashtext(et.code||p_day::text)::bigint) limit 1;
 if not found then return 0;end if;
 ln:=coalesce(p_language,case when mod(p_day-date '2026-12-20',2)=0 then 'es' else 'en' end);
 if ln not in ('es','en') then raise exception 'Idioma inválido';end if;
 design:=case when ln='es' then t.es else t.en end;
 next_at:=greatest((p_day::timestamp+interval '16 hours') at time zone 'America/Santo_Domingo',now()+interval '1 hour');
 foreach p in array array['facebook','instagram','tiktok'] loop
  fmt:=case when p='tiktok' and reel_ok then 'reel' when p='instagram' and reel_ok and extract(isodow from p_day) in (3,7) then 'reel' else 'graphic' end;
  k:=case when p_manual then 'manual:'||gen_random_uuid()::text else t.code||':'||p_day::text||':'||ln||':'||fmt end;
  d:=gen_random_uuid();
  cap:=design->>'caption'||case when ln='es' then E'\nPlanifica tu excursión en Beditours.com.\n' else E'\nPlan your excursion at Beditours.com.\n' end||design->>'tags'||' #Beditours';
  if p='facebook' then cap:=cap||E'\nhttps://beditours.com'||t.route||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post='||d::text;end if;
  insert into bt_social.drafts(id,platform,language,tour,source_path,caption,target_at,fingerprint,topic_code,creative_key)
  values(d,p,ln,t.tour,t.route,cap,next_at,case when p_manual then 'manual:'||d::text else p||':'||p_day::text end,t.code,k) on conflict do nothing;
  get diagnostics add_n=row_count;
  if add_n>0 then insert into bt_social.creative_jobs(job_key,topic,language,format) values(k,t.code,ln,fmt) on conflict do nothing;n:=n+1;end if;
 end loop;
 return n;
end $$;
-- Claims validate existing database-minted ticket. The only public writes remain in the prior delivery RPC.
create or replace function public.beditour_social_editorial(p_ticket uuid,p_action text,p_result jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r bt_social.runs%rowtype;j bt_social.creative_jobs%rowtype;m bt_social.media%rowtype;t bt_social.editorial_topics%rowtype;v_design jsonb;path text;mime text;sz bigint;origin_kind text;k text;claim_parent uuid; parent_path text; n integer:=0; d bt_social.drafts%rowtype;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes';
 if not found or r.slot<>date_trunc('hour',r.slot) then return null;end if;
 if p_action='research' then
   n:=bt_social.research_refresh();
   return jsonb_build_object('refreshed',n);
 elsif p_action='take' then
   if not exists(select from bt_social.editorial_config where id=1 and enabled and graphic_verified) or (select paused from bt_social.config) then return null;end if;
   update bt_social.creative_jobs set state='error',error='interrupted' where state='rendering' and started_at<now()-interval '5 minutes';
   if (select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted')>190000000 or (select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted' and origin<>'owner')>38000000 or (select count(*) from bt_social.media where state<>'deleted')>=195 then return null;end if;
   select x.* into j from bt_social.creative_jobs x where x.state in ('queued','error') and x.attempts<2 and x.run_slot is distinct from r.slot and exists(select from bt_social.drafts d0 where d0.creative_key=x.job_key and d0.state in ('pending','approved') and d0.media_id is null) and (x.format='graphic' or exists(select from bt_social.editorial_config where id=1 and reel_verified)) order by x.created_at,case when x.format='graphic' then 0 else 1 end limit 1 for update of x skip locked;
   if not found then return null;end if;
   select * into t from bt_social.editorial_topics where code=j.topic;
   -- Only use genuine photos classified for the exact subject; generic material never represents a named destination.
   select * into m from bt_social.media m0 where m0.origin='owner' and m0.state='ready' and m0.rights and m0.automatic and m0.mime='image/jpeg' and m0.tour=t.tour and m0.bytes<=6000000 and not exists(select from bt_social.creative_jobs old where old.parent_media_id=m0.id and old.finished_at>now()-interval '14 days') order by m0.created_at limit 1;
   claim_parent:=m.id;parent_path:=m.path;
   update bt_social.creative_jobs set state='rendering',attempts=attempts+1,run_slot=r.slot,started_at=now(),parent_media_id=claim_parent where job_key=j.job_key;
   v_design:=case j.language when 'es' then t.es else t.en end;
   return jsonb_build_object('key',j.job_key,'id',j.id,'path',j.id::text||case when j.format='reel' then '.mp4' else '.jpg' end,'format',j.format,'parent_path',parent_path,'parent_id',claim_parent,'design',jsonb_build_object('title',v_design->>'title','tips',v_design->'tips','label',t.tour,'language',j.language));
 elsif p_action in ('complete','fail') then
   k:=p_result->>'key';
   select * into j from bt_social.creative_jobs where job_key=k and run_slot=r.slot and state='rendering' for update;
   if not found then return null;end if;
   if p_action='fail' then update bt_social.creative_jobs set state='error',error=left(coalesce(p_result->>'error','render_error'),100) where job_key=k;return '{"ok":true}'::jsonb;end if;
   path:=j.id::text||case when j.format='reel' then '.mp4' else '.jpg' end;mime:=case when j.format='reel' then 'video/mp4' else 'image/jpeg' end;
   select (metadata->>'size')::bigint into sz from storage.objects where bucket_id='beditours-originals' and name=path;
   if sz is null or sz<=0 or sz>8000000 or sz<>(p_result->>'bytes')::bigint then raise exception 'Tamaño generado inválido';end if;
   if (select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted')+sz>200000000 or (select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted' and origin<>'owner')+sz>45000000 then raise exception 'Cuota creativa alcanzada';end if;
   if coalesce((p_result->>'photo_used')::boolean,false) then
    if j.parent_media_id is null or not exists(select from bt_social.media m0 where m0.id=j.parent_media_id and m0.state='ready' and m0.rights and m0.automatic) then raise exception 'Derechos del original no vigentes';end if;
    claim_parent:=j.parent_media_id;
   else claim_parent:=null;end if;
   origin_kind:=case when j.format='reel' then 'generated_reel' when claim_parent is not null then 'edited_photo' else 'generated_graphic' end;
   select * into t from bt_social.editorial_topics where code=j.topic;
   insert into bt_social.media(id,path,filename,mime,bytes,tour,description,rights,automatic,state,origin,parent_media_id)
   values(j.id,path,'Beditours-'||j.topic||'-'||j.language||case when j.format='reel' then '.mp4' else '.jpg' end,mime,sz,t.tour,'Diseño original Beditours; '||case when claim_parent is null then 'ilustración informativa, no fotografía del destino' else 'composición a partir de fotografía autorizada' end,true,true,'ready',origin_kind,claim_parent);
   update bt_social.creative_jobs set state='ready',media_id=j.id,parent_media_id=claim_parent,finished_at=now(),error=null where job_key=k;
   update bt_social.drafts set media_id=j.id where creative_key=k and state in ('pending','approved') and media_id is null;
   insert into bt_social.audit(action,item,detail) values('creative_ready',j.id,origin_kind);
   return jsonb_build_object('ok',true,'origin',origin_kind,'bytes',sz);
 elsif p_action='metric_targets' then
   return coalesce((select jsonb_agg(to_jsonb(x)) from(select id,platform,provider_id from bt_social.drafts d0 where state='published' and provider_id is not null and published_at>now()-interval '30 days' and not exists(select from bt_social.post_metrics pm where pm.draft_id=d0.id and pm.slot>now()-interval '18 hours') order by published_at desc limit 5)x),'[]'::jsonb);
 elsif p_action='metric_save' then
   select * into d from bt_social.drafts where id=(p_result->>'id')::uuid and state='published';
   if not found then return null;end if;
   insert into bt_social.post_metrics(draft_id,slot,reach,views,interactions,likes,comments,shares,saves,availability) values(d.id,r.slot,(p_result->>'reach')::bigint,(p_result->>'views')::bigint,(p_result->>'interactions')::bigint,(p_result->>'likes')::bigint,(p_result->>'comments')::bigint,(p_result->>'shares')::bigint,(p_result->>'saves')::bigint,left(coalesce(p_result->>'availability','unavailable'),30)) on conflict do nothing;
   return '{"ok":true}'::jsonb;
 end if;
 return null;
end $$;
revoke all on function public.beditour_social_editorial(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_editorial(uuid,text,jsonb) to service_role;
-- Read-only bot diagnostics and on-demand creation. Manual drafts still require approval.
create or replace function public.beditour_social_creative_bot(p_cmd jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a text:=p_cmd->>'action';n integer;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if a='status' then
  return jsonb_build_object('config',(select to_jsonb(c) from bt_social.editorial_config c),'topics',(select jsonb_agg(jsonb_build_object('code',code,'tour',tour,'title',es->>'title')) from bt_social.editorial_topics where enabled),'research',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from(select topic,evidence,landing_sessions,post_sessions,registered,confirmed,score,slot from bt_social.research_snapshots where slot=(select max(slot) from bt_social.research_snapshots) order by score desc)x),'generated',(select count(*) from bt_social.media where origin<>'owner' and state='ready'),'jobs',(select coalesce(jsonb_agg(to_jsonb(x)),'[]') from(select format,state,count(*) n from bt_social.creative_jobs group by format,state)x),'post_metrics',(select count(*) from bt_social.post_metrics where availability='available'));
 elsif a='request' then
  if not exists(select from bt_social.editorial_config where id=1 and enabled and graphic_verified) then raise exception 'Generación no disponible';end if;
  if p_cmd->>'topic' is null or not exists(select from bt_social.editorial_topics where code=p_cmd->>'topic' and enabled) or p_cmd->>'language' not in ('es','en') then raise exception 'Solicitud inválida';end if;
  if (select count(*) from bt_social.creative_jobs where created_at>now()-interval '24 hours' and job_key like 'manual:%')>=6 then raise exception 'Límite preventivo diario';end if;
  n:=bt_social.editorial_plan((now() at time zone 'America/Santo_Domingo')::date,p_cmd->>'topic',p_cmd->>'language',true);
  return jsonb_build_object('ok',true,'drafts',n);
 end if;
 raise exception 'Acción no válida';
end $$;
revoke all on function public.beditour_social_creative_bot(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_creative_bot(jsonb) to service_role;
revoke all on function bt_social.research_refresh(),bt_social.editorial_plan(date,text,text,boolean),bt_social.creative_parent_guard(),bt_social.creative_parent_revoke() from public,anon,authenticated;
