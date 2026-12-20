create or replace function public.beditour_social_editorial(p_ticket uuid,p_action text,p_result jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare r bt_social.runs%rowtype;j bt_social.creative_jobs%rowtype;m bt_social.media%rowtype;t bt_social.editorial_topics%rowtype;v_design jsonb;path text;mime text;sz bigint;origin_kind text;k text;claim_parent uuid; parent_path text; n integer:=0; d bt_social.drafts%rowtype;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes';
 if not found then return null;end if;
 -- Admin-minted non-hour diagnostic tickets may render only; public delivery remains blocked.
 if r.slot<>date_trunc('hour',r.slot) and p_action not in ('take','complete','fail','research') then return null;end if;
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
