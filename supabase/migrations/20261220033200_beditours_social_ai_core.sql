-- BEDITOURS SOCIAL AI 1.0. Isolated private schema; existing reservations and growth are read-only.
begin;
create schema if not exists bt_social;
revoke all on schema bt_social from public,anon,authenticated;
create table if not exists bt_social.config (
 id integer primary key check(id=1), mode text not null default 'evaluation' check(mode in ('evaluation','semi','autonomous')), paused boolean not null default false,
 authorized boolean not null default false, fb boolean not null default true, ig boolean not null default true, tt boolean not null default false, created_at timestamptz default now()
);
insert into bt_social.config(id) values(1) on conflict do nothing;
create table if not exists bt_social.runs (
 slot timestamptz primary key,ticket uuid unique, state text not null check(state in ('queued','running','ok','partial','error')),started timestamptz not null default now(),finished timestamptz, result jsonb
);
create table if not exists bt_social.connections (
 platform text primary key check(platform in ('facebook','instagram','tiktok')), observed timestamptz not null default now(), result jsonb not null
);
create table if not exists bt_social.metrics (
 platform text not null, slot timestamptz not null, followers bigint, posts bigint, reach bigint, impressions bigint, interactions bigint, views bigint,
 primary key(platform,slot)
);
create table if not exists bt_social.media (
 id uuid primary key default gen_random_uuid(), path text unique not null, filename text not null, mime text not null, bytes bigint not null check(bytes>0 and bytes<=20971520),
 tour text not null, description text not null default '', digest text, rights boolean not null default false, automatic boolean not null default false,
 state text not null default 'reserved' check(state in ('reserved','ready','excluded','deleted')), created_at timestamptz not null default now()
);
create unique index if not exists bt_social_media_digest on bt_social.media(digest) where digest is not null and state<>'deleted';
create table if not exists bt_social.drafts (
 id uuid primary key default gen_random_uuid(),platform text not null check(platform in ('facebook','instagram','tiktok')), language text not null check(language in ('es','en')),
 tour text not null, source_path text not null, caption text not null, media_id uuid references bt_social.media(id), target_at timestamptz not null, fingerprint text unique not null,
 state text not null default 'pending' check(state in ('pending','approved','rejected','revision','publishing','processing','published','review','assisted')),
 container_id text, provider_id text, attempts integer not null default 0, last_error text, approved_at timestamptz, published_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists bt_social.audit(id bigint generated always as identity primary key,at timestamptz default now(),action text not null, item uuid, detail text);
alter table bt_social.config enable row level security; alter table bt_social.runs enable row level security; alter table bt_social.connections enable row level security; alter table bt_social.metrics enable row level security; alter table bt_social.media enable row level security; alter table bt_social.drafts enable row level security; alter table bt_social.audit enable row level security;
revoke all on all tables in schema bt_social from public,anon,authenticated;
-- Media is private; read/upload/delete requires the existing Beditour owner authorization.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('beditours-originals','beditours-originals',false,20971520,array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime'])
on conflict(id) do nothing;
create or replace function public.beditour_social_upload_allowed(p_name text) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(public.beditour_admin_access(),false) and exists(select 1 from bt_social.media where path=p_name and state='reserved' and created_at>now()-interval '24 hours')
$$;
revoke all on function public.beditour_social_upload_allowed(text) from public,anon,authenticated;
grant execute on function public.beditour_social_upload_allowed(text) to authenticated;
create policy "bt_social_original_read" on storage.objects for select to authenticated using(bucket_id='beditours-originals' and (select public.beditour_admin_access()));
create policy "bt_social_original_upload" on storage.objects for insert to authenticated with check(bucket_id='beditours-originals' and public.beditour_social_upload_allowed(name));
create policy "bt_social_original_delete" on storage.objects for delete to authenticated using(bucket_id='beditours-originals' and (select public.beditour_admin_access()));
create or replace function bt_social.reserve_media(c jsonb) returns jsonb language plpgsql set search_path='' as $$
declare k uuid:=gen_random_uuid(); n bigint:=(c->>'bytes')::bigint; m text:=c->>'mime'; t text:=coalesce(c->>'tour','General'); h text:=nullif(c->>'digest',''); ext text; f text;
begin
 perform pg_advisory_xact_lock(19261226);
 if n is null or n<1 or n>20971520 or m not in ('image/jpeg','image/png','image/webp','video/mp4','video/quicktime') or t not in ('General','Isla Saona','Isla Catalina','Santo Domingo','Samaná','Buggy','Lancha privada','Barco privado') then raise exception 'Archivo no admitido';end if;
 if h is not null and h !~ '^[0-9a-f]{64}$' then raise exception 'Huella incorrecta';end if;
 if h is not null and exists(select from bt_social.media where digest=h and state<>'deleted') then raise exception 'Archivo repetido';end if;
 if (select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted')+n>200000000 or (select count(*) from bt_social.media where state<>'deleted')>=200 then raise exception 'Límite preventivo de biblioteca (200 MB / 200 archivos)';end if;
 ext:=case m when 'image/jpeg' then 'jpg' when 'image/png' then 'png' when 'image/webp' then 'webp' when 'video/mp4' then 'mp4' else 'mov' end;
 f:=k::text||'.'||ext;
 insert into bt_social.media(id,path,filename,mime,bytes,tour,description,digest) values(k,f,left(coalesce(c->>'filename','archivo'),120),m,n,t,left(coalesce(c->>'description',''),500),h);
 return jsonb_build_object('id',k,'path',f);
end $$;
create or replace function bt_social.control(c jsonb) returns jsonb language plpgsql set search_path='' as $$
declare a text:=coalesce(c->>'action','status'); k uuid; s text; p text; f text; m bt_social.media%rowtype; d bt_social.drafts%rowtype; n bigint;
begin
 if a='status' then
  return jsonb_build_object('config',(select to_jsonb(x) from bt_social.config x),'connections',coalesce((select jsonb_agg(to_jsonb(x) order by platform) from bt_social.connections x),'[]'::jsonb),
   'metrics',coalesce((select jsonb_agg(to_jsonb(x) order by slot desc) from (select * from bt_social.metrics order by slot desc limit 80)x),'[]'::jsonb),
   'media',coalesce((select jsonb_agg(to_jsonb(x) order by created_at desc) from (select * from bt_social.media where state<>'deleted' order by created_at desc limit 200)x),'[]'::jsonb),
   'drafts',coalesce((select jsonb_agg(to_jsonb(x) order by created_at desc) from (select * from bt_social.drafts order by created_at desc limit 100)x),'[]'::jsonb),
   'runs',coalesce((select jsonb_agg(jsonb_build_object('slot',slot,'state',state,'finished',finished,'result',result) order by slot desc) from (select * from bt_social.runs order by slot desc limit 12)x),'[]'::jsonb),
   'bytes',(select coalesce(sum(bytes),0) from bt_social.media where state<>'deleted'),'db_bytes',pg_database_size(current_database()),
   'attribution',jsonb_build_object('period_days',30,'social_sessions',(select count(*) from bt_growth.sessions where channel='social' and first_seen>=now()-interval '30 days'),'social_bookings',(select count(distinct a.booking) from bt_growth.attribution a join bt_growth.sessions s using(sid) where s.channel='social' and a.created>=now()-interval '30 days')));
 elsif a='reserve_media' then return bt_social.reserve_media(c);
 elsif a='pause' then update bt_social.config set paused=coalesce((c->>'value')::boolean,true), authorized=case when coalesce((c->>'value')::boolean,true) then false else authorized end;
 elsif a='platform' then p:=c->>'platform';if p='facebook' then update bt_social.config set fb=(c->>'value')::boolean;elsif p='instagram' then update bt_social.config set ig=(c->>'value')::boolean;elsif p='tiktok' then update bt_social.config set tt=(c->>'value')::boolean;else raise exception 'Plataforma inválida';end if;
 elsif a='mode' then s:=c->>'mode';if s not in ('evaluation','semi','autonomous') then raise exception 'Modo incorrecto';end if;
   -- Initial rollout is deliberately evaluation-only for public delivery. Mode UI records intent but cannot bypass release gate.
   update bt_social.config set mode=s,authorized=false;
 elsif a in ('finalize_media','media_rights','exclude_media','delete_media','approve','reject','revision','edit','manual_published') then
   k:=(c->>'id')::uuid;
   if a='finalize_media' then
    select * into m from bt_social.media where id=k and state='reserved' for update;
    if not found then raise exception 'Carga no registrada';end if;
    select (metadata->>'size')::bigint into n from storage.objects where bucket_id='beditours-originals' and name=m.path;
    if n is null or n<>m.bytes then raise exception 'Tamaño no coincide';end if;
    update bt_social.media set state='ready' where id=k;
   elsif a='media_rights' then
    update bt_social.media set rights=coalesce((c->>'rights')::boolean,false), automatic=coalesce((c->>'rights')::boolean,false) and coalesce((c->>'automatic')::boolean,false) where id=k and state='ready';
   elsif a='exclude_media' then update bt_social.media set state='excluded',automatic=false where id=k and state in ('ready','reserved');
   elsif a='delete_media' then
    if exists(select from storage.objects o join bt_social.media s on s.path=o.name where o.bucket_id='beditours-originals' and s.id=k) then raise exception 'Elimina primero el objeto privado';end if;
    update bt_social.media set state='deleted',automatic=false,rights=false where id=k;
   else
    select * into d from bt_social.drafts where id=k for update;
    if not found or d.state not in ('pending','approved','revision','assisted','rejected') then raise exception 'Publicación no editable';end if;
    if a='approve' then
     if d.platform<>'facebook' and d.media_id is null then raise exception 'Selecciona material original';end if;
     if d.media_id is not null and not exists(select from bt_social.media where id=d.media_id and state='ready' and rights) then raise exception 'Falta confirmación de derechos';end if;
     update bt_social.drafts set state='approved',approved_at=now() where id=k;
    elsif a='reject' then update bt_social.drafts set state='rejected',approved_at=null where id=k;
    elsif a='revision' then update bt_social.drafts set state='revision',approved_at=null where id=k;
    elsif a='edit' then
     if length(trim(coalesce(c->>'caption',''))) not between 5 and 2000 then raise exception 'Texto inválido';end if;
     update bt_social.drafts set caption=trim(c->>'caption'),media_id=nullif(c->>'media_id','')::uuid,target_at=coalesce((c->>'target_at')::timestamptz,target_at),state='pending',approved_at=null where id=k;
    elsif a='manual_published' then
     if d.platform<>'tiktok' or length(coalesce(c->>'provider_id','')) not between 3 and 100 then raise exception 'Identificador requerido';end if;
     update bt_social.drafts set state='assisted',provider_id=left(c->>'provider_id',100),published_at=now() where id=k;
    end if;
   end if;
 else raise exception 'Acción no admitida';end if;
 insert into bt_social.audit(action,item) values(a,k);
 return jsonb_build_object('ok',true);
end $$;
create or replace function public.beditour_social_admin(p_cmd jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce(public.beditour_admin_access(),false) then raise exception 'No autorizado' using errcode='42501';end if;
 return bt_social.control(p_cmd);
end $$;
revoke all on function public.beditour_social_admin(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_admin(jsonb) to authenticated;
create or replace function public.beditour_social_bot(p_cmd jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 return bt_social.control(p_cmd);
end $$;
revoke all on function public.beditour_social_bot(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_bot(jsonb) to service_role;
-- Daily draft planning reads verified guide routes and authorized originals; no generative billing.
create or replace function bt_social.plan() returns integer language plpgsql set search_path='' as $$
declare day_rd date:=(now() at time zone 'America/Santo_Domingo')::date; idx integer; ln text; v_tour text; route text; cap text; p text; a uuid; f text; added integer:=0; n integer;
begin
 if extract(isodow from day_rd) not in (1,3,5) and exists(select from bt_social.drafts) then return 0;end if;
 idx:=mod((day_rd-date '2026-12-19'+3650),5)+1;
 ln:=case when mod(day_rd-date '2026-12-19',2)=0 then 'es' else 'en' end;
 v_tour:=(array['Isla Saona','Isla Catalina','Santo Domingo','Samaná','General'])[idx];
 route:=(array['/guia-saona-o-catalina','/isla-catalina','/guia-que-ver-en-santo-domingo','/guia-samana-o-santo-domingo','/guia-excursiones-punta-cana-en-familia'])[idx];
 cap:=case ln when 'es' then '¿Planeas visitar República Dominicana? Descubre '||case when v_tour='General' then 'ideas de excursiones para tu próximo viaje' else v_tour end||' con Beditours. Consulta la guía y planifica tu excursión. #RepublicaDominicana #Beditours' else 'Planning a trip to the Dominican Republic? Explore '||case when v_tour='General' then 'excursion ideas for your next trip' else v_tour end||' with Beditours. Read our travel guide and plan your excursion. #DominicanRepublic #Beditours' end;
 select id into a from bt_social.media m where m.tour in (v_tour,'General') and m.state='ready' and m.rights and m.automatic and not exists(select from bt_social.drafts d where d.media_id=m.id and d.created_at>now()-interval '14 days') order by (m.tour=v_tour) desc,m.created_at desc limit 1;
 foreach p in array array['facebook','instagram','tiktok'] loop
  f:=p||':'||day_rd::text;
  insert into bt_social.drafts(platform,language,tour,source_path,caption,media_id,target_at,fingerprint)
   values(p,ln,v_tour,route,cap||case when p='facebook' then E'\nhttps://beditours.com'||route||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&utm_content='||day_rd::text else E'\nBeditours.com' end,a,((day_rd::timestamp+interval '16 hours') at time zone 'America/Santo_Domingo'),f) on conflict do nothing;
  get diagnostics n=row_count;added:=added+n;
 end loop; return added;
end $$;
-- One hourly ticket; read-only external diagnostics at most once per 6h. No public publishing in evaluation.
create or replace function bt_social.dispatch() returns text language plpgsql set search_path='' as $$
declare slot_at timestamptz:=date_trunc('hour',now()); t uuid:=gen_random_uuid();
begin
 if not pg_try_advisory_xact_lock(19261227) then return 'busy';end if;
 if (select paused from bt_social.config) then return 'paused';end if;
 if pg_database_size(current_database())>400000000 then return 'storage_limit';end if;
 update bt_social.runs set state='error',ticket=null,finished=now(),result=jsonb_build_object('error','timeout') where state in ('queued','running') and started<now()-interval '5 minutes';
 if exists(select from bt_social.runs where state in ('queued','running')) or exists(select from bt_social.runs where slot=slot_at) then return 'skip';end if;
 insert into bt_social.runs(slot,ticket,state) values(slot_at,t,'queued');
 perform net.http_post(url:='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/social-cycle',headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY'),body:=jsonb_build_object('ticket',t),timeout_milliseconds:=110000);
 return 'queued';
 exception when others then return 'error';
end $$;
create or replace function public.beditour_social_worker(p_ticket uuid,p_action text,p_result jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r bt_social.runs%rowtype; c bt_social.config%rowtype; x jsonb; p text; planned integer:=0; probe boolean;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from bt_social.runs where ticket=p_ticket and started>=now()-interval '5 minutes' for update;
 if not found then return null;end if;
 select * into c from bt_social.config;
 if p_action='claim' and r.state='queued' then
   if c.paused then update bt_social.runs set state='partial',ticket=null,finished=now(),result='{"paused":true}' where slot=r.slot;return null;end if;
   update bt_social.runs set state='running' where slot=r.slot;
   planned:=bt_social.plan();
   probe:=not exists(select from bt_social.connections where platform='facebook' and observed>now()-interval '6 hours');
   return jsonb_build_object('probe',probe,'planned',planned,'mode',c.mode);
 elsif p_action='finish' and r.state='running' then
  for x in select value from jsonb_array_elements(coalesce(p_result->'connections','[]'::jsonb)) loop
   p:=x->>'platform';
   if p in ('facebook','instagram','tiktok') then
    insert into bt_social.connections(platform,result) values(p,x) on conflict(platform) do update set result=excluded.result,observed=now();
    if x->>'status'='connected' then insert into bt_social.metrics(platform,slot,followers,posts,reach,impressions,interactions,views) values(p,r.slot,(x->>'followers')::bigint,(x->>'posts')::bigint,(x->>'reach')::bigint,(x->>'impressions')::bigint,(x->>'interactions')::bigint,(x->>'views')::bigint) on conflict do nothing;end if;
   end if;
  end loop;
  update bt_social.runs set state=case when p_result->>'status'='ok' then 'ok' else 'partial' end,finished=now(),ticket=null,result=p_result where slot=r.slot;
  return '{"ok":true}';
 end if;
 return null;
end $$;
revoke all on function public.beditour_social_worker(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_worker(uuid,text,jsonb) to service_role;
revoke all on all functions in schema bt_social from public,anon,authenticated;
commit;
;
