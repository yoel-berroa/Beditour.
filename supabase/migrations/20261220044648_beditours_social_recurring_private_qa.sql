-- Renew private upload checks before the existing 30-day delivery gate expires.
create or replace function public.beditour_social_qa_due(p_ticket uuid) returns text language plpgsql security definer set search_path='' as $$
declare r bt_social.runs%rowtype; g text; names text[]; good integer;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 select * into r from bt_social.runs where ticket=p_ticket and state='running' and started>=now()-interval '5 minutes';
 if not found or r.slot<>date_trunc('hour',r.slot) or not exists(select from bt_social.config where authorized and not paused and mode<>'evaluation') then return null;end if;
 foreach g in array array['legacy','graphic','reel'] loop
  if g<>'legacy' and not exists(select from bt_social.editorial_config where id=1 and enabled and graphic_verified and (g<>'reel' or reel_verified)) then continue;end if;
  if exists(select from bt_social.runs where finished>now()-interval '24 hours' and result->>'qa_cycle'=g) then continue;end if;
  names:=case g when 'legacy' then array['facebook_private_photo_upload','instagram_private_photo_container','instagram_private_video_container'] when 'graphic' then array['creative_facebook_graphic','creative_instagram_graphic'] else array['creative_instagram_reel'] end;
  select count(*) into good from unnest(names) n(test) where exists(select from bt_social.runs rr cross join lateral jsonb_array_elements(coalesce(rr.result->'tests','[]'::jsonb)) t where rr.finished>now()-interval '25 days' and t->>'test'=n.test and t->>'status'='passed');
  if good<cardinality(names) then return g;end if;
 end loop;
 return null;
end $$;
revoke all on function public.beditour_social_qa_due(uuid) from public,anon,authenticated;
grant execute on function public.beditour_social_qa_due(uuid) to service_role;
-- Latest test is authoritative, never use an older success to hide a newly failed test.
create or replace function bt_social.qa_passed(test_name text) returns boolean language sql stable set search_path='' as $$
 select coalesce((select t->>'status'='passed' from bt_social.runs r cross join lateral jsonb_array_elements(coalesce(r.result->'tests','[]'::jsonb)) t where r.finished>=now()-interval '30 days' and t->>'test'=test_name order by r.finished desc,(t->>'status'='passed') asc limit 1),false)
$$;
revoke all on function bt_social.qa_passed(text) from public,anon,authenticated;
-- Newly generated formats must have their own current private test as well.
do $migration$
declare f text; a text:='and (d0.media_id is null or (x.state=''ready'' and x.rights))'; b text:='where id=d.media_id and state=''ready'' and rights';
begin
 f:=pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure);
 if position(a in f)=0 or position(b in f)=0 then raise exception 'Delivery gate changed; inspect before modifying';end if;
 f:=replace(f,a,a||$condition$
   and (x.origin is null or x.origin='owner' or (d0.platform='facebook' and bt_social.qa_passed('creative_facebook_graphic')) or (d0.platform='instagram' and x.origin in ('generated_graphic','edited_photo') and bt_social.qa_passed('creative_instagram_graphic')) or (d0.platform='instagram' and x.origin='generated_reel' and bt_social.qa_passed('creative_instagram_reel')))
 $condition$);
 f:=replace(f,b,b||$condition$ and (origin='owner' or (d.platform='facebook' and bt_social.qa_passed('creative_facebook_graphic')) or (d.platform='instagram' and origin in ('generated_graphic','edited_photo') and bt_social.qa_passed('creative_instagram_graphic')) or (d.platform='instagram' and origin='generated_reel' and bt_social.qa_passed('creative_instagram_reel')))$condition$);
 execute f;
end $migration$;
