-- Las redes aprenden de sus errores (orden del propietario, 31-dic-2026).
-- Cada fallo de publicación y cada video que el propietario detiene queda anotado, con lo que él diga que estaba mal.
-- Si un error ya corregido vuelve a salir, se reabre y cuenta como repetido. Sin Cron nuevo.
create or replace function pg_temp.cambia(f regprocedure,de text[],a text[]) returns void language plpgsql as $f$
declare d text:=pg_get_functiondef(f);n text;i int;
begin for i in 1..cardinality(de) loop n:=replace(d,de[i],a[i]);if n=d then raise exception 'No encontrado en %: %',f,de[i];end if;d:=n;end loop;execute d;end $f$;

create table bt_social.lecciones(codigo text primary key,origen text not null check(origen in('propietario','sistema','revision')),
 error text not null,regla text,control text,estado text not null default 'abierta' check(estado in('abierta','corregida')),
 veces int not null default 1,repetida int not null default 0,primera timestamptz not null default now(),ultima timestamptz not null default now(),corregida timestamptz);
alter table bt_social.lecciones enable row level security;
revoke all on bt_social.lecciones from public,anon,authenticated;

create function bt_social.leccion(p_codigo text,p_origen text,p_error text) returns void language sql set search_path to '' as $f$
 insert into bt_social.lecciones as l(codigo,origen,error) values(p_codigo,p_origen,left(p_error,900))
 on conflict(codigo) do update set veces=l.veces+1,ultima=now(),error=left(excluded.error,900),
  repetida=l.repetida+(l.estado='corregida')::int,estado='abierta' $f$;
revoke all on function bt_social.leccion(text,text,text) from public,anon,authenticated;

-- Fallos de publicación: se anotan una vez, con el primer aviso.
select pg_temp.cambia('bt_social.failure_notice()',array['  perform bt_notify.owner_notice(k,'],array['  if not exists(select from bt_notify.rate_notices r where r.kind=k) then
   perform bt_social.leccion(''fallo:''||left(md5(f.reason),10),''sistema'',f.reason||'' Última vez: ''||f.title);
  end if;
  perform bt_notify.owner_notice(k,']);

-- El propietario detiene un video («No publicarlo»): queda anotado y el bot le pregunta qué estaba mal.
create function bt_social.leccion_rechazo() returns trigger language plpgsql set search_path to '' as $f$
begin
 perform bt_social.leccion('video:'||left(new.id::text,8),'propietario','Detuvo «'||new.filename||'» y todavía no dijo por qué.');
 return new;
end $f$;
revoke all on function bt_social.leccion_rechazo() from public,anon,authenticated;
create trigger leccion_rechazo after update of state on bt_social.media for each row
 when (old.state='ready' and new.state='excluded' and old.automatic and new.mime like 'video/%') execute function bt_social.leccion_rechazo();

select pg_temp.cambia('public.beditour_social_telegram(jsonb)',
 array['   elsif p in (''description'',''new_draft'') then',
  '   insert into bt_social.telegram_intents(purpose,payload,message_id) values(p,jsonb_build_object(''id'',k,''platform'',p_cmd->>''platform'',''language'',p_cmd->>''language''),(p_cmd->>''message_id'')::bigint);',
  '   elsif i.purpose=''new_draft'' then'],
 array['   elsif p=''leccion'' then
     if not exists(select from bt_social.media where id=k and mime like ''video/%'') then raise exception ''Video no encontrado'';end if;
   elsif p in (''description'',''new_draft'') then',
  '   insert into bt_social.telegram_intents(purpose,payload,message_id) values(p,jsonb_build_object(''id'',k,''platform'',p_cmd->>''platform'',''language'',p_cmd->>''language''),(p_cmd->>''message_id'')::bigint) returning id into q;
   if p=''leccion'' then update bt_social.telegram_intents set expires_at=now()+interval ''24 hours'' where id=q;end if;',
  '   elsif i.purpose=''leccion'' then
     if length(v) not between 3 and 800 then return ''{"handled":true,"ok":false,"reason":"Escríbelo en 3 a 800 caracteres."}''::jsonb;end if;
     insert into bt_social.lecciones as l(codigo,origen,error) values(''video:''||left(k::text,8),''propietario'',(select ''«''||filename||''»: '' from bt_social.media where id=k)||v)
      on conflict(codigo) do update set error=excluded.error,ultima=now(),estado=''abierta'';
   elsif i.purpose=''new_draft'' then']);

-- Resumen de los lunes: qué se aprendió.
create function bt_social.lecciones_texto(p_lunes date) returns text language sql stable set search_path to '' as $f$
 with w as (select (p_lunes-7)::timestamp at time zone 'America/Santo_Domingo' a),
 q as (select count(*) filter(where corregida>=w.a and estado='corregida') c,count(*) filter(where estado='abierta') p,count(*) filter(where repetida>0 and ultima>=w.a) r from bt_social.lecciones,w)
 select case when c+p+r=0 then '' else E'\n\n🧠 Errores: '||c||case when c=1 then ' corregido' else ' corregidos' end||', '||p||' por corregir'||case when r>0 then ', '||r||' volvieron a salir' else ' y ninguno repetido' end end from q $f$;
revoke all on function bt_social.lecciones_texto(date) from public,anon,authenticated;
select pg_temp.cambia('bt_social.resumen_texto(date)',array['  ||coalesce(bt_social.comienzos_texto(),'''')'],array['  ||coalesce(bt_social.comienzos_texto(),'''')||coalesce(bt_social.lecciones_texto(p_lunes),'''')']);

insert into bt_social.lecciones(codigo,origen,error,regla,control,estado,corregida) values
 ('foto-ajena','propietario','El video y las historias de zip line enseñaban un catamarán y otras actividades.','Las fotos de un día, de un carrusel y de un video son solo de esa excursión o de lugares que incluye.','tests/social-fotos.py y tests/videos_fotos.py','corregida',now()),
 ('foto-repetida','propietario','La portada del carrusel repetía la foto de una historia del mismo día.','Once fotos distintas al día: seis historias y cinco del carrusel.','tests/social-fotos.py','corregida',now()),
 ('zip-line-voz','propietario','La voz leía «zip line» como si fuera español.','En español se dice «zip láin».','tests/social-fotos.py revisa scripts/video/voz.py','corregida',now()),
 ('no-incluido','revision','Polaris y caballo enseñaban el Jungle River, y Polaris de noche el Sacred River, que no incluyen.','No enseñar un lugar que la página de esa excursión no diga que incluye.','tests/social-fotos.py','corregida',now());
