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
  cap:=(design->>'caption')||case when ln='es' then E'\nPlanifica tu excursión en Beditours.com.\n' else E'\nPlan your excursion at Beditours.com.\n' end||(design->>'tags')||' #Beditours';
  if p='facebook' then cap:=cap||E'\nhttps://beditours.com'||t.route||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post='||d::text;end if;
  insert into bt_social.drafts(id,platform,language,tour,source_path,caption,target_at,fingerprint,topic_code,creative_key)
  values(d,p,ln,t.tour,t.route,cap,next_at,case when p_manual then 'manual:'||d::text else p||':'||p_day::text end,t.code,k) on conflict do nothing;
  get diagnostics add_n=row_count;
  if add_n>0 then insert into bt_social.creative_jobs(job_key,topic,language,format) values(k,t.code,ln,fmt) on conflict do nothing;n:=n+1;end if;
 end loop;
 return n;
end $$;
