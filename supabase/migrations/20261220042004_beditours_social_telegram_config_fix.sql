-- Isolated mode/configuration write for PostgREST. No public publishing or worker changes.
create or replace function public.beditour_social_set_config(p_cmd jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a text:=p_cmd->>'action'; chosen text:=p_cmd->>'mode'; p text:=p_cmd->>'platform';
 v boolean; current_config bt_social.config%rowtype;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if a is null or a not in ('mode','pause','platform','disarm') then raise exception 'Acción no válida';end if;
 if a='mode' and (chosen is null or chosen not in ('evaluation','semi','autonomous')) then raise exception 'Modo incorrecto';end if;
 if a in ('pause','platform') then
   if jsonb_typeof(p_cmd->'value') is distinct from 'boolean' then raise exception 'Valor no válido';end if;
   v:=(p_cmd->>'value')::boolean;
 end if;
 if a='platform' and (p is null or p not in ('facebook','instagram','tiktok')) then raise exception 'Plataforma incorrecta';end if;
 update bt_social.config as cfg
 set mode=case when a='mode' then chosen else cfg.mode end,
 paused=case when a='pause' then v else cfg.paused end,
 fb=case when a='platform' and p='facebook' then v else cfg.fb end,
 ig=case when a='platform' and p='instagram' then v else cfg.ig end,
 tt=case when a='platform' and p='tiktok' then v else cfg.tt end,
 authorized=false
 where cfg.id=1
 returning cfg.* into current_config;
 if not found then raise exception 'Configuración no encontrada';end if;
 update bt_social.telegram_intents set used=true where purpose='authorize' and not used;
 insert into bt_social.audit(action,detail) values('telegram_'||a,'telegram_config_v2');
 return jsonb_build_object('ok',true,'config',to_jsonb(current_config));
end $$;
revoke all on function public.beditour_social_set_config(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_social_set_config(jsonb) to service_role;
