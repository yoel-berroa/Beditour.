-- New isolated delivery gate; existing social worker, reservations, and notification RPCs remain unchanged.
create table if not exists bt_social.delivery_claims(
 draft_id uuid primary key references bt_social.drafts(id), run_slot timestamptz not null,
 claimed_at timestamptz not null default now()
);
alter table bt_social.delivery_claims enable row level security;
revoke all on bt_social.delivery_claims from public,anon,authenticated;
create or replace function bt_social.qa_passed(test_name text) returns boolean
language sql stable set search_path='' as $$
 select exists(select 1 from bt_social.runs r cross join lateral jsonb_array_elements(coalesce(r.result->'tests','[]'::jsonb)) t
 where r.finished>=now()-interval '30 days' and t->>'test'=test_name and t->>'status'='passed');
$$;
revoke all on function bt_social.qa_passed(text) from public,anon,authenticated;
create or replace function public.beditour_social_release(p_cmd jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare a text:=p_cmd->>'action'; c bt_social.config%rowtype; k uuid; p text; lang text; cap text; t text; m uuid;
begin
 if auth.uid() is null or not coalesce(public.beditour_admin_access(),false) then raise exception 'No autorizado' using errcode='42501'; end if;
 if a='disarm' then update bt_social.config set authorized=false;
 elsif a='authorize' then
   select * into c from bt_social.config for update;
   if p_cmd->>'confirm' is distinct from 'AUTORIZAR' or c.mode='evaluation' or c.paused then raise exception 'Selecciona un modo de publicación y confirma AUTORIZAR';end if;
   if not (bt_social.qa_passed('facebook_private_photo_upload') and bt_social.qa_passed('instagram_private_photo_container')) then raise exception 'Pruebas privadas pendientes';end if;
   if not exists(select from bt_social.connections where platform='facebook' and observed>now()-interval '24 hours' and result->'token_debug'->>'status'='valid') then raise exception 'Verificación de Meta pendiente';end if;
   update bt_social.config set authorized=true;
 elsif a='new_draft' then
   p:=p_cmd->>'platform';lang:=p_cmd->>'language';cap:=trim(coalesce(p_cmd->>'caption',''));t:=coalesce(p_cmd->>'tour','General');m:=nullif(p_cmd->>'media_id','')::uuid;
   if p not in ('facebook','instagram','tiktok') or lang not in ('es','en') or length(cap) not between 5 and 2000 then raise exception 'Borrador inválido';end if;
   if m is not null and not exists(select from bt_social.media where id=m and state='ready' and rights) then raise exception 'Material sin derechos confirmados';end if;
   k:=gen_random_uuid();
   insert into bt_social.drafts(id,platform,language,tour,source_path,caption,media_id,target_at,fingerprint) values(k,p,lang,left(t,80),'/',cap,m,coalesce((p_cmd->>'target_at')::timestamptz,now()+interval '1 hour'),'manual:'||k);
 else raise exception 'Acción inválida'; end if;
 insert into bt_social.audit(action,item) values(a,k);
 return jsonb_build_object('ok',true,'id',k);
end $$;
revoke all on function public.beditour_social_release(jsonb) from public,anon;
grant execute on function public.beditour_social_release(jsonb) to authenticated;
create or replace function public.beditour_social_delivery(p_ticket uuid,p_action text,p_result jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r bt_social.runs%rowtype; c bt_social.config%rowtype; d bt_social.drafts%rowtype; m bt_social.media%rowtype; k uuid; st text; provider text; container text;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes' for update;
 if not found then return null;end if;
 -- Non-hourly QA tickets can never publish.
 if r.slot<>date_trunc('hour',r.slot) then return null;end if;
 select * into c from bt_social.config;
 if p_action='take' then
   if c.paused or not c.authorized or c.mode='evaluation' then return null;end if;
   if not exists(select from bt_social.connections where platform='facebook' and observed>now()-interval '24 hours' and result->'token_debug'->>'status'='valid') then return null;end if;
   -- Unknown delivery outcome requires review; never retry an ambiguous public write.
   update bt_social.drafts d0 set state='review',last_error='Resultado de publicación incierto; revisar manualmente' from bt_social.delivery_claims x where d0.id=x.draft_id and d0.state='publishing' and x.claimed_at<now()-interval '5 minutes';
   select d0.* into d from bt_social.drafts d0 left join bt_social.media x on x.id=d0.media_id
   where d0.platform in ('facebook','instagram') and ((d0.platform='facebook' and c.fb) or (d0.platform='instagram' and c.ig))
   and ((d0.state='approved') or (d0.state='processing' and d0.container_id is not null) or (c.mode='autonomous' and d0.state='pending' and d0.fingerprint ~ '^(facebook|instagram):[0-9]{4}-[0-9]{2}-[0-9]{2}$' and x.automatic))
   and d0.target_at<=now() and d0.target_at>now()-interval '7 days' and d0.attempts<6
   and not exists(select from bt_social.delivery_claims y where y.draft_id=d0.id and y.run_slot=r.slot)
   and not exists(select from bt_social.drafts z where z.platform=d0.platform and z.state='published' and z.published_at>now()-interval '24 hours')
   and (d0.media_id is null or (x.state='ready' and x.rights))
   and ((d0.platform='facebook' and (d0.media_id is null or x.mime in ('image/jpeg','image/png')) and bt_social.qa_passed('facebook_private_photo_upload')) or (d0.platform='instagram' and ((x.mime='image/jpeg' and bt_social.qa_passed('instagram_private_photo_container')) or (x.mime='video/mp4' and bt_social.qa_passed('instagram_private_video_container')))))
   order by (d0.state='processing') desc,d0.target_at,d0.created_at limit 1 for update of d0 skip locked;
   if not found then return null;end if;
   insert into bt_social.delivery_claims(draft_id,run_slot) values(d.id,r.slot) on conflict(draft_id) do update set run_slot=excluded.run_slot,claimed_at=now();
   update bt_social.drafts set state='publishing',attempts=attempts+1 where id=d.id;
   select * into m from bt_social.media where id=d.media_id;
   return jsonb_build_object('id',d.id,'platform',d.platform,'caption',d.caption,'container_id',d.container_id,'path',m.path,'mime',m.mime,'attempts',d.attempts+1);
 end if;
 k:=(p_result->>'id')::uuid;
 select d0.* into d from bt_social.drafts d0 join bt_social.delivery_claims x on d0.id=x.draft_id where d0.id=k and x.run_slot=r.slot and d0.state='publishing' for update of d0;
 if not found then return null;end if;
 if p_action='permit' then
   return to_jsonb(not c.paused and c.authorized and c.mode<>'evaluation' and ((d.platform='facebook' and c.fb) or (d.platform='instagram' and c.ig)) and (d.media_id is null or exists(select from bt_social.media where id=d.media_id and state='ready' and rights)));
 elsif p_action='save' then
   st:=p_result->>'state';provider:=nullif(p_result->>'provider_id','');container:=nullif(p_result->>'container_id','');
   if st not in ('published','processing','review','approved') then raise exception 'Estado inválido';end if;
   if st='published' and (provider is null or provider !~ '^[0-9]{5,30}(_[0-9]{5,30})?$') then raise exception 'ID inválido';end if;
   if st='processing' and (container is null or container !~ '^[0-9]{5,30}$') then raise exception 'Contenedor inválido';end if;
   if st='processing' and d.attempts>=6 then st:='review';end if;
   update bt_social.drafts set state=st,provider_id=coalesce(provider,provider_id),container_id=coalesce(container,container_id),published_at=case when st='published' then now() else published_at end,last_error=left(p_result->>'error',240) where id=k;
   insert into bt_social.audit(action,item,detail) values('delivery_'||st,k,d.platform);
   return '{"ok":true}'::jsonb;
 end if;
 return null;
end $$;
revoke all on function public.beditour_social_delivery(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_delivery(uuid,text,jsonb) to service_role;
