-- Bound singleton configuration writes (Supabase safeupdate requires WHERE). Preserve every existing operation and gate.
CREATE OR REPLACE FUNCTION bt_social.control(c jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
 elsif a='pause' then update bt_social.config set paused=coalesce((c->>'value')::boolean,true), authorized=case when coalesce((c->>'value')::boolean,true) then false else authorized end where id=1;
 elsif a='platform' then p:=c->>'platform';if p='facebook' then update bt_social.config set fb=(c->>'value')::boolean where id=1;elsif p='instagram' then update bt_social.config set ig=(c->>'value')::boolean where id=1;elsif p='tiktok' then update bt_social.config set tt=(c->>'value')::boolean where id=1;else raise exception 'Plataforma inválida';end if;
 elsif a='mode' then s:=c->>'mode';if s not in ('evaluation','semi','autonomous') then raise exception 'Modo incorrecto';end if;
   -- Initial rollout is deliberately evaluation-only for public delivery. Mode UI records intent but cannot bypass release gate.
   update bt_social.config set mode=s,authorized=false where id=1;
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
end $function$;

CREATE OR REPLACE FUNCTION public.beditour_social_release(p_cmd jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a text:=p_cmd->>'action'; c bt_social.config%rowtype; k uuid; p text; lang text; cap text; t text; m uuid;
begin
 if auth.uid() is null or not coalesce(public.beditour_admin_access(),false) then raise exception 'No autorizado' using errcode='42501'; end if;
 if a='disarm' then update bt_social.config set authorized=false where id=1;
 elsif a='authorize' then
   select * into c from bt_social.config for update;
   if p_cmd->>'confirm' is distinct from 'AUTORIZAR' or c.mode='evaluation' or c.paused then raise exception 'Selecciona un modo de publicación y confirma AUTORIZAR';end if;
   if not (bt_social.qa_passed('facebook_private_photo_upload') and bt_social.qa_passed('instagram_private_photo_container')) then raise exception 'Pruebas privadas pendientes';end if;
   if not exists(select from bt_social.connections where platform='facebook' and observed>now()-interval '24 hours' and result->'token_debug'->>'status'='valid') then raise exception 'Verificación de Meta pendiente';end if;
   update bt_social.config set authorized=true where id=1;
 elsif a='new_draft' then
   p:=p_cmd->>'platform';lang:=p_cmd->>'language';cap:=trim(coalesce(p_cmd->>'caption',''));t:=coalesce(p_cmd->>'tour','General');m:=nullif(p_cmd->>'media_id','')::uuid;
   if p not in ('facebook','instagram','tiktok') or lang not in ('es','en') or length(cap) not between 5 and 2000 then raise exception 'Borrador inválido';end if;
   if m is not null and not exists(select from bt_social.media where id=m and state='ready' and rights) then raise exception 'Material sin derechos confirmados';end if;
   k:=gen_random_uuid();
   insert into bt_social.drafts(id,platform,language,tour,source_path,caption,media_id,target_at,fingerprint) values(k,p,lang,left(t,80),'/',cap,m,coalesce((p_cmd->>'target_at')::timestamptz,now()+interval '1 hour'),'manual:'||k);
 else raise exception 'Acción inválida'; end if;
 insert into bt_social.audit(action,item) values(a,k);
 return jsonb_build_object('ok',true,'id',k);
end $function$;

CREATE OR REPLACE FUNCTION public.beditour_social_telegram(p_cmd jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a text:=p_cmd->>'action'; i bt_social.telegram_intents%rowtype; c bt_social.config%rowtype;
 m bt_social.media%rowtype; d bt_social.drafts%rowtype; k uuid; q uuid; p text; v text;
 lang text; cap text; t text; ts timestamptz; tmp jsonb; was_auto boolean;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501'; end if;
 -- Clear stale confirmations without retaining the reply text.
 if a in ('prepare','bind_prompt') then
   delete from bt_social.telegram_intents where expires_at<now()-interval '1 day';
 end if;
 if a='disarm' then
   update bt_social.config set authorized=false where id=1;
   update bt_social.telegram_intents set used=true where purpose='authorize' and not used;
   insert into bt_social.audit(action,detail) values('disarm','telegram');
 elsif a in ('mode','pause','platform') then
   if a='platform' and (p_cmd->>'platform' not in ('facebook','instagram','tiktok') or p_cmd->>'value' is null) then raise exception 'Plataforma inválida';end if;
   perform bt_social.control(p_cmd);
   -- Any control change invalidates old authorization prompts. Changing a platform requires a new authorization.
   update bt_social.config set authorized=false where id=1;
   update bt_social.telegram_intents set used=true where purpose='authorize' and not used;
   insert into bt_social.audit(action,detail) values('telegram_'||a,'telegram');
 elsif a='prepare' then
   p:=p_cmd->>'purpose';
   if p='authorize' then
     select * into c from bt_social.config for update;
     if c.paused or c.mode='evaluation' or c.authorized or not(c.fb or c.ig) then raise exception 'Selecciona el modo y una plataforma Meta activa';end if;
     if not(bt_social.qa_passed('facebook_private_photo_upload') and bt_social.qa_passed('instagram_private_photo_container')) then raise exception 'Pruebas privadas pendientes';end if;
     if not exists(select from bt_social.connections where platform='facebook' and observed>now()-interval '24 hours' and result->'token_debug'->>'status'='valid') then raise exception 'Verificación de Meta pendiente';end if;
     update bt_social.telegram_intents set used=true where purpose='authorize' and not used;
     insert into bt_social.telegram_intents(purpose,payload,expires_at) values(p,to_jsonb(c),now()+interval '5 minutes') returning id into q;
   elsif p in ('rights','delete') then
     k:=(p_cmd->>'id')::uuid;
     select * into m from bt_social.media where id=k and state in ('ready','excluded','reserved') for update;
     if not found or (p='rights' and m.state<>'ready') then raise exception 'Archivo no disponible';end if;
     update bt_social.telegram_intents set used=true where purpose in ('rights','delete') and payload->>'id'=k::text and not used;
     insert into bt_social.telegram_intents(purpose,payload,expires_at) values(p,jsonb_build_object('id',k,'snapshot',to_jsonb(m),'automatic',coalesce((p_cmd->>'automatic')::boolean,false)),now()+interval '5 minutes') returning id into q;
   else raise exception 'Confirmación no permitida';end if;
   return jsonb_build_object('ok',true,'id',q);
 elsif a='confirm' then
   select * into i from bt_social.telegram_intents where id=(p_cmd->>'id')::uuid and not used and expires_at>now() and purpose in ('authorize','rights','delete') for update;
   if not found then raise exception 'Confirmación vencida o utilizada';end if;
   if i.purpose='authorize' then
     select * into c from bt_social.config for update;
     if to_jsonb(c) is distinct from i.payload or c.paused or c.mode='evaluation' or c.authorized or not(c.fb or c.ig) then raise exception 'La configuración cambió; confirma de nuevo';end if;
     if not(bt_social.qa_passed('facebook_private_photo_upload') and bt_social.qa_passed('instagram_private_photo_container')) then raise exception 'Pruebas privadas pendientes';end if;
     if not exists(select from bt_social.connections where platform='facebook' and observed>now()-interval '24 hours' and result->'token_debug'->>'status'='valid') then raise exception 'Verificación de Meta pendiente';end if;
     update bt_social.config set authorized=true where id=1;
   else
     k:=(i.payload->>'id')::uuid;
     select * into m from bt_social.media where id=k for update;
     if not found or to_jsonb(m) is distinct from i.payload->'snapshot' then raise exception 'El material cambió; vuelve a confirmar';end if;
     if i.purpose='rights' then
       if m.state<>'ready' then raise exception 'Archivo no disponible';end if;
       update bt_social.media set rights=true,automatic=coalesce((i.payload->>'automatic')::boolean,false) where id=k;
     else
       if exists(select from bt_social.drafts where media_id=k and state='publishing') then raise exception 'Una publicación está en curso; vuelve a intentar';end if;
       update bt_social.media set state='excluded',rights=false,automatic=false where id=k;
       tmp:=jsonb_build_object('path',m.path,'media_id',k);
     end if;
   end if;
   update bt_social.telegram_intents set used=true where id=i.id;
   insert into bt_social.audit(action,item,detail) values('telegram_confirm_'||i.purpose,k,'telegram');
   return jsonb_build_object('ok',true,'purpose',i.purpose)||coalesce(tmp,'{}'::jsonb);
 elsif a='cancel' then
   update bt_social.telegram_intents set used=true where id=(p_cmd->>'id')::uuid;
 elsif a in ('revoke_rights','exclude','restore','tour') then
   k:=(p_cmd->>'id')::uuid;
   select * into m from bt_social.media where id=k and state in ('ready','excluded') for update;
   if not found then raise exception 'Archivo no disponible';end if;
   if a='revoke_rights' then update bt_social.media set rights=false,automatic=false where id=k;
   elsif a='exclude' then update bt_social.media set state='excluded',automatic=false,rights=false where id=k;
   elsif a='restore' then
     if not exists(select from storage.objects where bucket_id='beditours-originals' and name=m.path) then raise exception 'Archivo no encontrado';end if;
     update bt_social.media set state='ready',rights=false,automatic=false where id=k;
   else
     t:=p_cmd->>'tour';
     if t is null or t not in ('General','Isla Saona','Isla Catalina','Santo Domingo','Samaná','Buggy','Lancha privada','Barco privado') then raise exception 'Excursión incorrecta';end if;
     update bt_social.media set tour=t where id=k;
   end if;
   update bt_social.telegram_intents set used=true where purpose in ('rights','delete') and payload->>'id'=k::text and not used;
   insert into bt_social.audit(action,item,detail) values('telegram_'||a,k,'telegram');
 elsif a='attach' then
   k:=(p_cmd->>'id')::uuid; q:=(p_cmd->>'media_id')::uuid;
   select * into d from bt_social.drafts where id=k and state in ('pending','approved','revision','rejected','assisted') and published_at is null for update;
   if not found then raise exception 'Borrador no editable';end if;
   if not exists(select from bt_social.media where id=q and state='ready' and rights) then raise exception 'Material no autorizado';end if;
   update bt_social.drafts set media_id=q,state='pending',approved_at=null where id=k;
   insert into bt_social.audit(action,item,detail) values('telegram_attach',k,'telegram');
 elsif a='bind_prompt' then
   p:=p_cmd->>'purpose'; k:=(p_cmd->>'id')::uuid;
   if p in ('caption','schedule','manual_published') then
     select * into d from bt_social.drafts where id=k and state in ('pending','approved','revision','rejected','assisted') and published_at is null;
     if not found or (p='manual_published' and d.platform<>'tiktok') then raise exception 'Borrador no editable';end if;
   elsif p in ('description','new_draft') then
     select * into m from bt_social.media where id=k and state='ready';
     if not found or (p='new_draft' and not m.rights) then raise exception 'Archivo sin autorización';end if;
     if p='new_draft' and (p_cmd->>'platform' not in ('facebook','instagram','tiktok') or p_cmd->>'language' not in ('es','en')) then raise exception 'Plataforma o idioma incorrecto';end if;
   else raise exception 'Solicitud no válida';end if;
   insert into bt_social.telegram_intents(purpose,payload,message_id) values(p,jsonb_build_object('id',k,'platform',p_cmd->>'platform','language',p_cmd->>'language'),(p_cmd->>'message_id')::bigint);
 elsif a='consume_prompt' then
   select * into i from bt_social.telegram_intents where message_id=(p_cmd->>'message_id')::bigint for update;
   if not found then return '{"handled":false}'::jsonb;end if;
   if i.used or i.expires_at<=now() then return '{"handled":true,"ok":false,"reason":"La solicitud venció; abre el menú de nuevo."}'::jsonb;end if;
   k:=(i.payload->>'id')::uuid; v:=trim(coalesce(p_cmd->>'value',''));
   if i.purpose='description' then
     if length(v)>500 then return '{"handled":true,"ok":false,"reason":"Máximo 500 caracteres."}'::jsonb;end if;
     update bt_social.media set description=v where id=k and state='ready';
   elsif i.purpose='new_draft' then
     if length(v) not between 5 and 2000 then return '{"handled":true,"ok":false,"reason":"Texto de 5 a 2000 caracteres."}'::jsonb;end if;
     select * into m from bt_social.media where id=k and state='ready' and rights;
     if not found then return '{"handled":true,"ok":false,"reason":"Material no autorizado."}'::jsonb;end if;
     q:=gen_random_uuid();
     insert into bt_social.drafts(id,platform,language,tour,source_path,caption,media_id,target_at,fingerprint) values(q,i.payload->>'platform',i.payload->>'language',m.tour,'/',v,k,now()+interval '1 hour','manual:'||q);
   else
     select * into d from bt_social.drafts where id=k and state in ('pending','approved','revision','rejected','assisted') and published_at is null for update;
     if not found then return '{"handled":true,"ok":false,"reason":"Borrador no editable."}'::jsonb;end if;
     if i.purpose='caption' then
       if length(v) not between 5 and 2000 then return '{"handled":true,"ok":false,"reason":"Texto de 5 a 2000 caracteres."}'::jsonb;end if;
       update bt_social.drafts set caption=v,state='pending',approved_at=null where id=k;
     elsif i.purpose='schedule' then
       if v !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}$' then return '{"handled":true,"ok":false,"reason":"Usa AAAA-MM-DD HH:MM."}'::jsonb;end if;
       begin ts:=v::timestamp at time zone 'America/Santo_Domingo';
       exception when others then return '{"handled":true,"ok":false,"reason":"Fecha u hora inválida."}'::jsonb;end;
       if ts<=now() or ts>now()+interval '90 days' then return '{"handled":true,"ok":false,"reason":"Fecha futura, hasta 90 días."}'::jsonb;end if;
       update bt_social.drafts set target_at=ts,state='pending',approved_at=null where id=k;
     elsif i.purpose='manual_published' then
       if d.platform<>'tiktok' or length(v) not between 3 and 100 then return '{"handled":true,"ok":false,"reason":"Identificador o enlace de 3 a 100 caracteres."}'::jsonb;end if;
       perform bt_social.control(jsonb_build_object('action','manual_published','id',k,'provider_id',v));
     else raise exception 'Solicitud inválida';end if;
   end if;
   update bt_social.telegram_intents set used=true where id=i.id;
   insert into bt_social.audit(action,item,detail) values('telegram_'||i.purpose,coalesce(q,k),'telegram');
   return jsonb_build_object('handled',true,'ok',true,'purpose',i.purpose,'id',coalesce(q,k));
 else raise exception 'Acción Telegram no admitida';end if;
 return '{"ok":true}'::jsonb;
end $function$;