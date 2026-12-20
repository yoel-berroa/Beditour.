-- Private Telegram administration. No changes to reservation, delivery worker or web RPCs.
create table if not exists bt_social.telegram_intents(
 id uuid primary key default gen_random_uuid(),
 purpose text not null check(purpose in ('authorize','rights','delete','caption','schedule','description','new_draft','manual_published')),
 payload jsonb not null,
 message_id bigint unique,
 expires_at timestamptz not null default now()+interval '10 minutes',
 used boolean not null default false
);
alter table bt_social.telegram_intents enable row level security;
revoke all on bt_social.telegram_intents from public,anon,authenticated;

create or replace function public.beditour_social_telegram(p_cmd jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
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
   update bt_social.config set authorized=false;
   update bt_social.telegram_intents set used=true where purpose='authorize' and not used;
   insert into bt_social.audit(action,detail) values('disarm','telegram');
 elsif a in ('mode','pause','platform') then
   if a='platform' and (p_cmd->>'platform' not in ('facebook','instagram','tiktok') or p_cmd->>'value' is null) then raise exception 'Plataforma inválida';end if;
   perform bt_social.control(p_cmd);
   -- Any control change invalidates old authorization prompts. Changing a platform requires a new authorization.
   update bt_social.config set authorized=false;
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
     update bt_social.config set authorized=true;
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
end $$;
revoke all on function public.beditour_social_telegram(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_telegram(jsonb) to service_role;
