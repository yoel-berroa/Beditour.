-- Aviso breve al propietario por Telegram cuando sale la guía diaria. Uno por día; sin datos de clientes.
create table bt_notify.guide_reports(
 day date primary key, title text not null check(length(title) between 3 and 160), path text check(path ~ '^/guia-[a-z0-9-]{1,100}$'),
 reason text not null check(length(reason) between 3 and 500), questions text check(length(questions)<=700), made timestamptz not null default now(), sent timestamptz);
alter table bt_notify.guide_reports enable row level security;
revoke all on bt_notify.guide_reports from public,anon,authenticated;

-- La llama la tarea diaria de la guía. p_path nulo: hoy no salió guía.
create function bt_notify.guide_report(p_title text,p_path text,p_reason text,p_questions text default null) returns text language plpgsql set search_path to '' as $f$
declare d date:=(now() at time zone 'America/Santo_Domingo')::date;
begin
 insert into bt_notify.guide_reports as g(day,title,path,reason,questions) values(d,trim(p_title),nullif(trim(p_path),''),trim(p_reason),nullif(trim(p_questions),''))
  on conflict(day) do update set title=excluded.title,path=excluded.path,reason=excluded.reason,questions=excluded.questions,made=now() where g.sent is null;
 if not found then return 'ya enviado hoy';end if;
 perform bt_notify.wake('guide');
 return 'en camino';
end $f$;
revoke all on function bt_notify.guide_report(text,text,text,text) from public,anon,authenticated;

create function public.bt_notify_guide(p_cmd jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
begin
 if p_cmd->>'action'='due' then return (select to_jsonb(g)-'made'-'sent' from bt_notify.guide_reports g where sent is null and made>now()-interval '20 hours' order by day desc limit 1);
 elsif p_cmd->>'action'='sent' then update bt_notify.guide_reports set sent=now() where day=(p_cmd->>'day')::date and sent is null;return 'true'::jsonb;end if;
 raise exception 'Acción no válida' using errcode='22023';
end $f$;
revoke all on function public.bt_notify_guide(jsonb) from public,anon,authenticated;
grant execute on function public.bt_notify_guide(jsonb) to service_role;

-- Si Telegram falla, se repite cada 10 minutos.
do $m$
declare f text:=pg_get_functiondef('bt_notify.recover()'::regprocedure); a text:='perform bt_notify.wake(''health'');end if;';
begin
 if position(a in f)=0 or position('''guide''' in f)>0 then raise exception 'recover cambió';end if;
 execute replace(f,a,a||$x$
 if exists(select from bt_notify.guide_reports where sent is null and made>now()-interval '20 hours')
  and not exists(select from bt_notify.calls where kind='guide' and made>now()-interval '10 minutes') then perform bt_notify.wake('guide');end if;$x$);
end $m$;
