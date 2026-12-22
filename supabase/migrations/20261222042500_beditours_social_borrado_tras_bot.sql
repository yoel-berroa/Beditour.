-- Borrar tras publicar (margen de 2 horas) o, si solo va a mano (TikTok/WhatsApp), tras enviarlo al bot.
alter table bt_social.media add column if not exists sent_at timestamptz;
drop function if exists public.beditour_social_cleanup(uuid,text,uuid[]);
create or replace function public.beditour_social_cleanup(p_ticket uuid,p_action text,p_ids uuid[] default null,p_path text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare out jsonb;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if not exists(select from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes') then return null;end if;
 if p_action='take' then
  with family as (
   -- Cada archivo con sus propios borradores y los de los diseños derivados de él.
   select m.id,m.origin,m.created_at,m.sent_at,d.platform,d.state,d.published_at,d.target_at
   from bt_social.media m
   left join bt_social.media c on c.parent_media_id=m.id
   left join bt_social.drafts d on d.media_id=m.id or d.media_id=c.id
   where m.state in ('ready','excluded')
  ), eligible as (
   select id from family group by id,origin,created_at,sent_at
   having
    -- Nada en curso, dudoso o todavía programado en Facebook o Instagram.
    not coalesce(bool_or(state in ('publishing','processing','review')
      or (platform in ('facebook','instagram') and state in ('pending','approved') and target_at>now()-interval '8 days')
      or (platform='tiktok' and state in ('pending','approved') and sent_at is null and created_at>now()-interval '7 days')),false)
    and (
     max(published_at)<now()-interval '2 hours'
     or (origin<>'owner' and max(published_at) is null and (sent_at is not null or created_at<now()-interval '7 days'))
    )
  )
  update bt_social.media m set state='deleted',rights=false,automatic=false from eligible e where m.id=e.id;
  select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'path',x.path)),'[]'::jsonb) into out
   from (select id,path from bt_social.media where state='deleted' and purged_at is null order by created_at limit 20) x;
  return out;
 elsif p_action='done' then
  update bt_social.media set purged_at=now() where id=any(p_ids) and state='deleted';
  return '{"ok":true}'::jsonb;
 elsif p_action='sent' then
  update bt_social.media set sent_at=now() where path=p_path and origin<>'owner';
  return '{"ok":true}'::jsonb;
 end if;
 return null;
end $$;
revoke all on function public.beditour_social_cleanup(uuid,text,uuid[],text) from public,anon,authenticated;
grant execute on function public.beditour_social_cleanup(uuid,text,uuid[],text) to service_role;
