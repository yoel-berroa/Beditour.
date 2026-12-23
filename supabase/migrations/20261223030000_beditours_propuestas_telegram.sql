-- Privadas: proponer otra fecha con la misma confirmación de un solo uso.
alter table bt_notify.private_intents drop constraint private_intents_action_check;
alter table bt_notify.private_intents add constraint private_intents_action_check check(action in ('approve','reject','propose'));
alter table bt_notify.private_intents add column day date;
do $do$
declare s text:=pg_get_functiondef('public.bt_notify_private(jsonb)'::regprocedure);
 edits text[]:=array[
  ' problem text;',' problem text; nd date;',
  '''date'',coalesce(r.proposed_date,r.excursion_date),''vessel'',i.vessel','''date'',coalesce(i.day,r.proposed_date,r.excursion_date),''vessel'',i.vessel',
  '   elsif act=''reject'' then','   elsif act=''propose'' then
    if r.availability not in (''requested'',''proposed'') then return jsonb_build_object(''error'',''BEDITOUR_STALE'',''ref'',r.reference); end if;
    begin nd:=(p->>''date'')::date; exception when others then nd:=null; end;
    if nd is null or nd>rd::date+500 then return jsonb_build_object(''error'',''INVALID_DATE'',''ref'',r.reference); end if;
    if nd=r.excursion_date or nd=r.proposed_date then return jsonb_build_object(''error'',''SAME_DATE'',''ref'',r.reference); end if;
    if beditour_private.reason(r.excursion,nd,rd) is not null then return jsonb_build_object(''error'',''CLOSED_DATE'',''ref'',r.reference); end if;
   elsif act=''reject'' then',
  'private_intents(booking,action,vessel,late,version) values(r.id,act,u,coalesce(why=''cutoff'',false) and act=''approve'',r.updated_at)','private_intents(booking,action,vessel,late,version,day) values(r.id,act,u,coalesce(why=''cutoff'',false) and act=''approve'',r.updated_at,nd)',
  '''vessels'',case when op=''read''','''offer'',i.day,''days'',case when op=''read'' then (select jsonb_agg(g::date order by g) from generate_series(r.excursion_date-3,r.excursion_date+4,interval ''1 day'') g
    where g::date<>r.excursion_date and g::date is distinct from r.proposed_date and beditour_private.reason(r.excursion,g::date,rd) is null) end,
  ''vessels'',case when op=''read'''];
begin
 for n in 1..array_length(edits,1)/2 loop
  if position(edits[n*2-1] in s)=0 then raise exception 'definición inesperada %',n; end if;
  s:=replace(s,edits[n*2-1],edits[n*2]);
 end loop;
 execute s;
end $do$;

-- (La parte de delfines quedó sustituida por 20261223031500_beditours_delfines_otro_dia.sql.)
