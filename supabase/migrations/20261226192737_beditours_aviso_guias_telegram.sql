-- Autorizado por el propietario el 26-dic-2026: aviso por Telegram de la guía de cada día y, una vez por semana, de los temas.
-- La guía diaria la publica GitHub Actions sin IA. Para conservar el aviso por Telegram, la base lee el resultado público
-- (publicación «guia-diaria») y usa el aviso de siempre. Sin llaves nuevas ni entradas públicas. week_report envía la lista de la semana.
create table bt_notify.guide_pulls(day date primary key,fetch_id bigint,at timestamptz not null default now(),pending boolean not null default true);
alter table bt_notify.guide_pulls enable row level security;
revoke all on bt_notify.guide_pulls from public,anon,authenticated;
create function bt_notify.guide_fetch() returns void language plpgsql set search_path to '' as $function$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date; h numeric:=extract(epoch from (now() at time zone 'America/Santo_Domingo')::time)/3600; p bt_notify.guide_pulls; w jsonb; extra text;
begin
 if h<6.7 or h>21 or exists(select from bt_notify.guide_reports where day=d) then return;end if;
 select * into p from bt_notify.guide_pulls where day=d;
 if p.day is null or (not p.pending and p.at<now()-interval '15 minutes') then
  delete from bt_notify.guide_pulls where day<d-30;
  insert into bt_notify.guide_pulls(day,fetch_id) values(d,net.http_get(url:='https://github.com/yoel-berroa/Beditour./releases/download/guia-diaria/estado.json',timeout_milliseconds:=20000))
   on conflict(day) do update set fetch_id=excluded.fetch_id,at=now(),pending=true;
  return;
 end if;
 if not p.pending or p.at>now()-interval '25 seconds' then return;end if;
 update bt_notify.guide_pulls set pending=false where day=d;
 begin select content::jsonb into w from net._http_response where id=p.fetch_id and status_code=200;exception when others then w:=null;end;
 select string_agg('• '||x,E'\n') into extra from jsonb_array_elements_text(coalesce(w->'avisos','[]'::jsonb)) x;
 if w->>'fecha'=d::text and w->>'estado'='publicada' and w->>'ruta' ~ '^/guia-[a-z0-9-]{1,100}$' then
  perform bt_notify.guide_report(left(w->>'titulo',160),w->>'ruta',left((w->>'motivo')||coalesce(E'\n\n⚠️ Quedó en espera:\n'||extra,''),500),null);
 -- Si no salió, se espera a los otros pases de la mañana antes de avisar.
 elsif w->>'fecha'=d::text and h>12.5 then
  perform bt_notify.guide_report(left(coalesce(w->>'titulo','Hoy no salió ninguna guía'),160),null,left(coalesce(w->>'motivo','No hay más datos.')||coalesce(E'\n'||extra,''),440)||E'\n\nPásale este mensaje a Claude.',null);
 elsif h>15 then
  perform bt_notify.guide_report('Hoy no salió ninguna guía',null,'El programa que las publica no se ejecutó hoy. Pásale este mensaje a Claude.',null);
 end if;
end $function$;
do $$
declare d text; a text:=E' if exists(select from bt_notify.guide_reports where sent is null'; c text;
begin
 select pg_get_functiondef('bt_notify.recover'::regproc) into d;
 if (length(d)-length(replace(d,a,'')))/length(a)<>1 then raise exception 'No encuentro el sitio en recover'; end if;
 execute replace(d,a,E' begin perform bt_notify.guide_fetch();exception when others then raise warning ''guia: %'',sqlerrm;end;\n'||a);
 select conname into c from pg_constraint where conrelid='bt_notify.rate_notices'::regclass and pg_get_constraintdef(oid) like '%reservas%';
 execute format('alter table bt_notify.rate_notices drop constraint %I',c);
end $$;
alter table bt_notify.rate_notices add constraint rate_notices_kind_check check(kind in('tasa','reservas','guias'));
create function bt_notify.week_report(p_text text) returns text language sql set search_path to '' as $function$
 select case when bt_notify.owner_notice('guias',p_text) is null then 'ya enviado hoy' else 'en camino' end $function$;
revoke all on function bt_notify.guide_fetch(),bt_notify.week_report(text) from public,anon,authenticated;
