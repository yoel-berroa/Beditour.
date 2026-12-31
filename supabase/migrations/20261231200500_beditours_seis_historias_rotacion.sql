-- Aplicada el 31-dic-2026 como «beditours_seis_historias_rotacion».
-- Propietario: desde el 1-ene-2027, cada día una excursión (por turnos) con 6 historias, carrusel y video del mismo tema.
alter table bt_social.drafts drop constraint drafts_clase_check;
alter table bt_social.drafts add constraint drafts_clase_check check (clase = any (array['foto','video','historia1','historia2','historia3','historia4','historia5','historia6']));

create or replace function bt_social.hora(p_clase text) returns time language sql immutable set search_path='' as $f$
 select case p_clase when 'historia1' then time '08:00' when 'historia2' then time '10:30' when 'foto' then time '12:30' when 'historia3' then time '13:30'
  when 'historia4' then time '17:00' when 'video' then time '19:30' when 'historia5' then time '20:30' when 'historia6' then time '22:00' end $f$;

create or replace function bt_social.pieza(p_clase text, p_at timestamptz) returns text language sql stable set search_path='' as $f$
 select case when p_clase='foto' then 'Foto' when p_clase='video' then 'Video' when p_clase like 'historia%' then 'Historia' else 'Publicación' end
  ||case when extract(hour from p_at at time zone 'America/Santo_Domingo') in(1,13) then ' de la ' else ' de las ' end||to_char(p_at at time zone 'America/Santo_Domingo','FMHH12:MI')
  ||case when extract(hour from p_at at time zone 'America/Santo_Domingo')<12 then ' a. m.' else ' p. m.' end $f$;

create or replace function bt_social.tema_rotacion(p_day date) returns text language sql immutable set search_path='' as $f$
 select (array['zipline','saona','buggy','city','delfines','samana','sacred','private','polaris','catalina','caballo','barco','sacrednoche','vip','jetski','park','buggyvip','polarisnoche'])
  [(((p_day-date '2027-01-01')%18)+18)%18+1] $f$;
revoke all on function bt_social.tema_rotacion(date) from public, anon, authenticated;

create or replace function bt_social.plan_dia(p_day date) returns integer language plpgsql set search_path='' as $f$
declare c text;p text;t bt_social.editorial_topics%rowtype;ln text;at_ts timestamptz;k text;d uuid;ds jsonb;cap text;n integer:=0;m integer;
begin
 if p_day<date '2027-01-01' then return 0;end if;
 select * into t from bt_social.editorial_topics where code=bt_social.tema_rotacion(p_day) and enabled;
 if not found then return 0;end if;
 -- Todo el día en un idioma: el del video de esa excursión si ya está; si no, por turnos.
 select x.language into ln from bt_social.drafts x where x.clase='video' and x.source_path=t.route and x.state in('approved','processing','publishing','published') and (x.target_at at time zone 'America/Santo_Domingo')::date=p_day limit 1;
 if ln is null then select x.language into ln from bt_social.drafts x where x.clase like 'historia%' and x.topic_code=t.code and (x.target_at at time zone 'America/Santo_Domingo')::date=p_day limit 1;end if;
 ln:=coalesce(ln,case when mod(p_day-date '2027-01-01',2)=0 then 'es' else 'en' end);
 ds:=case when ln='es' then t.es else t.en end;
 foreach c in array array['historia1','historia2','foto','historia3','historia4','historia5','historia6'] loop
  at_ts:=(p_day+bt_social.hora(c)) at time zone 'America/Santo_Domingo';
  continue when now()>at_ts+interval '1 hour' or exists(select from bt_social.drafts x where x.clase=c and x.platform in('facebook','instagram') and (x.target_at at time zone 'America/Santo_Domingo')::date=p_day);
  k:=t.code||':'||p_day||':'||ln||':'||c;
  foreach p in array array['facebook','instagram'] loop
   d:=gen_random_uuid();
   cap:=(ds->>'caption')||case when ln='es' then E'\nReserva en Beditours.com'||case when p='instagram' and c='foto' then ' (enlace en la biografía)' else '' end||E' o escríbenos por WhatsApp: +1 829 977 2410.\n'
     else E'\nBook at Beditours.com'||case when p='instagram' and c='foto' then ' (link in bio)' else '' end||E' or message us on WhatsApp: +1 829 977 2410.\n' end||(ds->>'tags')||' #Beditours';
   if p='facebook' and c='foto' then cap:=cap||E'\nhttps://beditours.com'||t.route||'?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post='||d;end if;
   insert into bt_social.drafts(id,platform,language,tour,source_path,caption,target_at,fingerprint,topic_code,creative_key,clase,state,approved_at)
    values(d,p,ln,t.tour,t.route,cap,at_ts,case when c='foto' then p||':'||p_day else c||':'||p_day||':'||p end,t.code,k,c,case when c='foto' then 'pending' else 'approved' end,case when c='foto' then null else now() end) on conflict do nothing;
   get diagnostics m=row_count;n:=n+m;
   if m>0 then insert into bt_social.creative_jobs(job_key,topic,language,format) values(k,t.code,ln,case when c='foto' then 'graphic' else 'story' end) on conflict do nothing;end if;
  end loop;
 end loop;
 return n;
end $f$;

do $do$
declare s text; n text;
begin
 s:=pg_get_functiondef('public.beditour_social_whatsapp'::regproc);
 n:=replace(s,$a$d.clase in('video','historia1','historia2')$a$,$b$(d.clase='video' or d.clase like 'historia%')$b$);
 if n=s then raise exception 'whatsapp sin cambio';end if; execute n;

 s:=pg_get_functiondef('public.beditour_social_editorial'::regproc);
 n:=replace(s,$a$and m0.bytes<=6000000 and not exists$a$,$b$and m0.bytes<=6000000 and j.job_key !~ ':historia[1-6]$' and not exists$b$);
 n:=replace(n,$a$order by x.created_at,case when x.format='graphic' then 0 else 1 end limit 1$a$,
   $b$order by (select min(d1.target_at) from bt_social.drafts d1 where d1.creative_key=x.job_key),x.created_at limit 1$b$);
 if position('d1.creative_key' in n)=0 or position('j.job_key !~' in n)=0 then raise exception 'editorial sin cambio';end if; execute n;

 s:=pg_get_functiondef('bt_social.failures'::regproc);
 n:=replace(s,$a$unnest(array['historia1','foto','video','historia2']) z$a$,
   $b$unnest(case when g.d>=date '2027-01-01' then array['historia1','historia2','foto','historia3','historia4','video','historia5','historia6'] else array['historia1','foto','video','historia2'] end) z$b$);
 if n=s then raise exception 'failures sin cambio';end if; execute n;

 -- Cada video va al primer día libre de su misma excursión; si no hay, al primer día libre.
 s:=pg_get_functiondef('public.beditour_social_video'::regproc);
 n:=replace(s,$a$  d:=hoy;
  while $a$,$b$  select x::date into d from generate_series(greatest(hoy,date '2027-01-01')::timestamp,(hoy+40)::timestamp,interval '1 day') x
   where exists(select from bt_social.editorial_topics e where e.code=bt_social.tema_rotacion(x::date) and e.route=p_data->>'route')
    and (x::date>hoy or (now() at time zone 'America/Santo_Domingo')::time<='20:30')
    and not exists(select from bt_social.drafts z where z.platform in ('facebook','instagram') and (z.target_at at time zone 'America/Santo_Domingo')::date=x::date and z.clase='video' and z.state not in ('rejected','revision') and not exists(select from bt_social.media q where q.id=z.media_id and q.state='excluded'))
   order by x limit 1;
  if d is null then d:=hoy;
  while $b$);
 n:=replace(n,$a$loop d:=d+1; end loop;$a$,$b$loop d:=d+1; end loop; end if;$b$);
 if position('end loop; end if;' in n)=0 or position('tema_rotacion' in n)=0 then raise exception 'video sin cambio';end if; execute n;
end $do$;
