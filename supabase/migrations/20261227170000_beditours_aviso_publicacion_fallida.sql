-- Aviso por Telegram cuando una publicación de Facebook o Instagram no sale (orden del propietario, 27-dic-2026).
-- Un mensaje por publicación, con el motivo en español. Lo revisa el Cron de avisos que ya existía; el panel lee la misma lista.
alter table bt_notify.rate_notices drop constraint rate_notices_kind_check;
alter table bt_notify.rate_notices add constraint rate_notices_kind_check check (kind=any(array['tasa','reservas','guias','seguridad']) or kind ~ '^redes:[0-9a-f]{12}$');

create or replace function bt_social.failure_reason(p_error text,p_job text) returns text language sql immutable set search_path to '' as $$
 select case
  when p_error ~ '/190\]' then 'La conexión con Facebook e Instagram venció. Hay que volver a conectarla.'
  when p_error ~ '/(4|17|32|613|9|9007)\]' then 'Facebook o Instagram pusieron un límite por muchas acciones seguidas.'
  when p_error ~ '/(10|200|283)\]' then 'Facebook o Instagram no dieron permiso para publicar.'
  when p_error ~ 'container_not_ready' then 'Instagram no pudo procesar el video o la foto.'
  when p_error ~ 'storage_failure|original_path|sign_failure' then 'No se pudo abrir el archivo guardado.'
  when p_error ~ 'provider_id|verify' then 'Se envió, pero la red no confirmó que quedó publicada. Revisa tu página antes de repetirla.'
  when p_error ~* 'no confirmado|incierto' then 'Facebook o Instagram no respondió bien y no se sabe si salió. Revisa tu página antes de repetirla.'
  when p_job='quota_full' then 'El espacio de fotos y videos guardados estaba lleno, así que no se pudo guardar la imagen ni el video.'
  when p_job='interrupted' then 'El programa se cortó mientras creaba la imagen o el video.'
  when p_job is not null then 'Falló la creación de la imagen o el video.'
  when p_error is not null then left(p_error,200)
 end $$;

-- Publicaciones que debieron salir y no salieron. Facebook e Instagram de la misma publicación van juntas.
-- No cuentan: TikTok (lo sube él), lo rechazado o reemplazado, ni nada mientras el sistema esté en pausa.
create or replace function bt_social.failures() returns table(key text,title text,networks text[],target timestamptz,reason text,ids uuid[])
language sql stable set search_path to '' as $$
 with c as (select * from bt_social.config where id=1), late as (
  select d.*,m.state media_state,m.filename,m.automatic,m.rights,j.state job_state,j.error job_error,
   coalesce(nullif(d.topic_code,'')||':'||d.target_at::text,case when d.fingerprint like 'boton:%' then d.fingerprint end,d.media_id::text,d.id::text) k,
   exists(select from bt_social.drafts z where z.platform=d.platform and z.state='published' and z.fingerprint not like 'boton:%' and z.published_at>now()-interval '18 hours') and d.fingerprint not like 'boton:%' waiting
  from bt_social.drafts d cross join c left join bt_social.media m on m.id=d.media_id left join bt_social.creative_jobs j on j.job_key=d.creative_key
  where d.platform in ('facebook','instagram') and (case d.platform when 'facebook' then c.fb else c.ig end) and d.published_at is null
   and d.target_at between now()-interval '7 days' and now() and d.target_at>='2026-12-26' and coalesce(m.state,'ready') not in ('excluded','deleted')
   and (d.state='review' or (d.state in ('pending','approved','processing','publishing') and d.target_at<now()-interval '3 hours' and not c.paused and c.mode<>'evaluation' and (c.mode='autonomous' or d.state<>'pending')))
 )
 select l.k,
  max(case when l.fingerprint like 'boton:%' then 'Publicación con el botón de reservar · '||l.tour
   else coalesce(l.filename,'Foto «'||(select t.es->>'title' from bt_social.editorial_topics t where t.code=l.topic_code)||'»','Publicación de '||l.tour||': '||left(l.caption,70)) end),
  array_agg(distinct initcap(l.platform)),min(l.target_at),
  max(coalesce(bt_social.failure_reason(l.last_error,case when l.media_id is null then case l.job_state when 'error' then coalesce(l.job_error,'error') end end),
   case when l.attempts>=6 then 'Se intentó 6 veces y la red no la aceptó.'
    when l.media_id is null and l.creative_key is not null then 'El programa no llegó a crear la imagen o el video a tiempo.'
    when l.media_id is null and l.platform='instagram' then 'No tiene foto ni video, y Instagram no publica sin uno.'
    when l.media_id is not null and l.rights is not true then 'La foto o el video no tiene permiso para publicarse.'
    when not (select authorized from c) then 'La publicación automática no está autorizada. Se activa en el menú de redes del bot.'
    when not exists(select from bt_social.connections x where x.platform='facebook' and x.observed>now()-interval '24 hours' and x.result->'token_debug'->>'status'='valid') then 'La conexión con Facebook e Instagram no está respondiendo o venció.'
    when l.waiting then 'Esperaba turno, porque ese mismo día ya había salido otra publicación.'
    else 'No salió a su hora y el sistema no registró el motivo.' end)),
  array_agg(l.id)
 from late l where l.state='review' or not l.waiting or l.target_at<now()-interval '24 hours' group by l.k
 union all
 -- Día de publicación sin nada preparado. Lunes, miércoles y viernes, video; martes, jueves y sábado, foto.
 select 'dia:'||g.d,case when extract(isodow from g.d) in (1,3,5) then 'Video del día' else 'Foto del día' end,
  (select array_remove(array[case when fb then 'Facebook' end,case when ig then 'Instagram' end],null) from c),(g.d+time '16:00') at time zone 'America/Santo_Domingo',
  case when extract(isodow from g.d) in (1,3,5) then 'No había ningún video preparado para ese día.' else 'El programa no preparó la publicación de ese día.' end,'{}'::uuid[]
 from (select x::date d from generate_series(greatest(date '2026-12-28',(now() at time zone 'America/Santo_Domingo')::date-1),(now() at time zone 'America/Santo_Domingo')::date,interval '1 day') x) g cross join c
 where extract(isodow from g.d)<7 and not c.paused and c.mode<>'evaluation' and now()>=(g.d+time '20:00') at time zone 'America/Santo_Domingo'
  and not exists(select from bt_social.drafts d where d.platform in ('facebook','instagram') and d.fingerprint not like 'boton:%' and (d.target_at at time zone 'America/Santo_Domingo')::date=g.d and (d.state<>'rejected' or d.last_error is null))
 union all
 select 'programa:'||(now() at time zone 'America/Santo_Domingo')::date,'Programa de publicaciones',(select array_remove(array[case when fb then 'Facebook' end,case when ig then 'Instagram' end],null) from c),now(),
  'El programa que publica en las redes lleva más de 4 horas sin trabajar bien.','{}'::uuid[]
 from c where not c.paused and not exists(select from bt_social.runs r where r.finished>now()-interval '4 hours' and r.state in ('ok','partial') and not r.result ? 'error');
$$;

create or replace function bt_social.failure_text(title text,networks text[],target timestamptz,reason text,key text) returns text language sql stable set search_path to '' as $$
 select case when key like 'programa:%' then E'⚠️ REDES: el programa está parado\n\n'||reason||E'\nMientras siga así no saldrán publicaciones en '||array_to_string(networks,' ni en ')||'.'
  else E'⚠️ REDES: una publicación no salió\n\n'||title||E'\nDebía salir: '||to_char(target at time zone 'America/Santo_Domingo','DD/MM/YYYY HH12:MI AM')||E'\nNo salió en: '||array_to_string(networks,' e ')||E'\n\nMotivo: '||reason end
  ||E'\n\nPara arreglarlo, pásale este mensaje a Claude.' $$;

create or replace function bt_social.failure_notice() returns integer language plpgsql set search_path to '' as $$
declare f record; k text; n integer:=0;
begin
 if extract(hour from now() at time zone 'America/Santo_Domingo') not between 7 and 21 then return 0;end if;
 for f in select * from bt_social.failures() order by target loop
  k:='redes:'||left(md5(f.key),12);
  -- Uno por publicación. Si Telegram falló, se repite pasados 10 minutos.
  continue when exists(select from bt_notify.rate_notices r where r.kind=k and (r.sent is not null or r.made>now()-interval '10 minutes'));
  perform bt_notify.owner_notice(k,bt_social.failure_text(f.title,f.networks,f.target,f.reason,f.key));
  n:=n+1;exit when n>=3;
 end loop;
 return n;
end $$;
revoke all on function bt_social.failure_reason(text,text),bt_social.failures(),bt_social.failure_text(text,text[],timestamptz,text,text),bt_social.failure_notice() from public,anon,authenticated;

do $patch$
declare d text;n text;
begin
 -- El panel web y el bot reciben la lista de fallos.
 d:=pg_get_functiondef('bt_social.control(jsonb)'::regprocedure);
 n:=replace(d,'''bytes'',(select coalesce(sum(bytes),0)','''failures'',coalesce((select jsonb_agg(to_jsonb(x) order by target desc) from bt_social.failures() x),''[]''::jsonb),''bytes'',(select coalesce(sum(bytes),0)');
 if n=d then raise exception 'control';end if;execute n;
 -- Cada 10 minutos, dentro del Cron de avisos: así avisa aunque se pare el de redes.
 d:=pg_get_functiondef('bt_notify.recover()'::regprocedure);
 n:=replace(d,' if not exists(select from bt_notify.calls where kind=''disputes''',' if mod(extract(minute from now())::int,10)=5 then begin perform bt_social.failure_notice();exception when others then raise warning ''redes: %'',sqlerrm;end;end if;'||chr(10)||' if not exists(select from bt_notify.calls where kind=''disputes''');
 if n=d then raise exception 'recover';end if;execute n;
end $patch$;
-- Motivo real de la publicación del 26-dic, comprobado en los registros («Cuota creativa alcanzada»).
update bt_social.creative_jobs set error='quota_full' where job_key in ('family:2026-12-26:es:graphic','family:2026-12-26:es:reel') and state='error';
