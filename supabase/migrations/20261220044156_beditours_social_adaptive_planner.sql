-- Keep the existing planner and scheduling cadence; activate only when private graphic QA is confirmed.
do $migration$
declare f text; marker text:=E'begin\n if extract(isodow from day_rd)';
begin
 f:=pg_get_functiondef('bt_social.plan()'::regprocedure);
 if position(marker in f)=0 then raise exception 'Planner changed: inspect before integration';end if;
 f:=replace(f,marker,$body$begin
 if exists(select from bt_social.editorial_config where id=1 and enabled and graphic_verified) then
   perform bt_social.research_refresh();
   if not exists(select from bt_social.drafts where topic_code is not null and fingerprint ~ '^(facebook|instagram|tiktok):') then
      added:=bt_social.editorial_plan(day_rd);
      if added>0 then
        update bt_social.drafts set state='revision',last_error='Sustituido por calendario editorial: revisar si deseas reutilizarlo' where topic_code is null and media_id is null and state='pending' and fingerprint ~ '^(facebook|instagram|tiktok):[0-9]{4}-[0-9]{2}-[0-9]{2}$' and target_at<now();
      end if;
      return added;
   end if;
   if extract(isodow from day_rd) in (1,3,5) then return bt_social.editorial_plan(day_rd);end if;
   return 0;
 end if;
 if extract(isodow from day_rd)$body$);
 execute f;
end $migration$;
