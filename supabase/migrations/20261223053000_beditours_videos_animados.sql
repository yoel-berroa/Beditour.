-- Videos animados: lunes, miércoles y viernes. Fotos reales: martes, jueves y sábado.
create or replace function public.beditour_social_video(p_ticket uuid,p_action text,p_data jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $f$
declare k uuid; d date; hoy date:=(now() at time zone 'America/Santo_Domingo')::date; at_ts timestamptz; p text; di uuid; cap text; nombre text; viejo boolean;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if not exists(select from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes') then return null;end if;
 if p_action='check' then
  viejo:=coalesce((select max(at) from bt_social.audit where action='video_animado'),'2026-12-23'::timestamptz)<now()-interval '6 days' and not exists(select from bt_social.audit where action='video_stale' and at>now()-interval '7 days');
  if viejo then insert into bt_social.audit(action,detail) values('video_stale','sin videos nuevos');end if;
  return jsonb_build_object('stale',viejo,'new',p_data->>'id'<>'' and not exists(select from bt_social.drafts where fingerprint like 'animado:'||(p_data->>'id')||':%'));
 elsif p_action='register' then
  k:=(p_data->>'media')::uuid;
  if (p_data->>'id') !~ '^[a-z0-9-]{3,90}$' or p_data->>'language' not in ('es','en') or length(p_data->>'caption') not between 20 and 2100 or (p_data->>'route') !~ '^/[a-z0-9-]*$' then raise exception 'Video inválido';end if;
  if exists(select from bt_social.drafts where fingerprint like 'animado:'||(p_data->>'id')||':%') then return null;end if;
  -- Primer lunes, miércoles o viernes sin otra publicación prevista.
  d:=hoy;
  while extract(isodow from d) not in (1,3,5) or (d=hoy and (now() at time zone 'America/Santo_Domingo')::time>'20:00') or exists(select from bt_social.drafts z where z.platform in ('facebook','instagram') and (z.target_at at time zone 'America/Santo_Domingo')::date=d and (z.fingerprint like 'animado:%' or z.fingerprint ~ '^(facebook|instagram):') and z.state not in ('rejected','revision')) loop d:=d+1; end loop;
  at_ts:=greatest((d+time '16:00') at time zone 'America/Santo_Domingo',now());
  insert into bt_social.media(id,path,filename,mime,bytes,tour,description,digest,origin,state,rights,automatic)
   values(k,k||'.mp4',left('Video '||(p_data->>'title'),120),'video/mp4',(p_data->>'bytes')::bigint,left(p_data->>'tour',80),'Video animado de Beditours: '||left(p_data->>'title',300),p_data->>'digest','generated_reel','ready',true,true);
  foreach p in array array['instagram','facebook'] loop
   di:=gen_random_uuid();cap:=p_data->>'caption';
   if p='facebook' then cap:=cap||E'\nhttps://beditours.com'||(p_data->>'route')||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post='||di;end if;
   insert into bt_social.drafts(id,platform,language,tour,source_path,caption,media_id,target_at,fingerprint,state,approved_at)
    values(di,p,p_data->>'language',left(p_data->>'tour',80),p_data->>'route',cap,k,at_ts,'animado:'||(p_data->>'id')||':'||p,'approved',now());
  end loop;
  insert into bt_social.audit(action,item,detail) values('video_animado',k,p_data->>'id');
  nombre:=(array['lunes','martes','miércoles','jueves','viernes','sábado','domingo'])[extract(isodow from d)::int];
  return jsonb_build_object('ok',true,'cuando',case when d=hoy then 'hoy' else 'el '||nombre||' '||extract(day from d)::int||'/'||extract(month from d)::int end||' por la tarde');
 end if;
 return null;
end $f$;
revoke all on function public.beditour_social_video(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_video(uuid,text,jsonb) to service_role;
do $m$ declare s text;
begin
 s:=pg_get_functiondef('bt_social.plan()'::regprocedure);
 if position('in (1,3,5) then return bt_social.editorial_plan' in s)=0 then raise exception 'plan() cambió';end if;
 execute replace(s,'in (1,3,5) then return bt_social.editorial_plan','in (2,4,6) then return bt_social.editorial_plan');
 -- Con una publicación diaria, el margen exacto de 24 horas iba corriendo la hora cada día.
 s:=pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure);
 if position('z.published_at>now()-interval ''24 hours''' in s)=0 then raise exception 'delivery cambió';end if;
 execute replace(s,'z.published_at>now()-interval ''24 hours''','z.published_at>now()-interval ''18 hours''');
end $m$;
