-- Freno contra reservas falsas (propietario, 1/1/2027). Se activa solo: 10 reservas en 15 minutos, 20 en una hora, 60 en un día o 60 correos enviados hoy.
-- Mientras está activo hay que comprobar que se es una persona. Se apaga a los 30 minutos sin intentos sin comprobar.
create table bt_notify.freno(singleton boolean primary key default true check(singleton),hasta timestamptz,desde timestamptz,url text);
create table bt_notify.freno_pasos(at timestamptz not null default clock_timestamp());
create table bt_notify.humanos(request_id uuid primary key,at timestamptz not null default now());
create index freno_pasos_at on bt_notify.freno_pasos(at);
alter table bt_notify.freno enable row level security;
alter table bt_notify.freno_pasos enable row level security;
alter table bt_notify.humanos enable row level security;
revoke all on bt_notify.freno,bt_notify.freno_pasos,bt_notify.humanos from public,anon,authenticated,service_role;
grant select on bt_notify.freno,bt_notify.humanos to service_role;
insert into bt_notify.freno default values;
alter table bt_notify.rate_notices drop constraint if exists rate_notices_kind_check;
alter table bt_notify.rate_notices add constraint rate_notices_kind_check check(kind in('tasa','reservas','guias','seguridad','freno') or kind~'^(redes|hotel):[0-9a-f]{12}$');

create function public.beditour_brake(p jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare f bt_notify.freno; r uuid:=(p->>'request_id')::uuid; t timestamptz:=clock_timestamp(); activo boolean; persona boolean;
begin
 if auth.role() is distinct from 'service_role' then raise exception 'No autorizado' using errcode='42501';end if;
 if p->>'op'='url' then return (select jsonb_build_object('url',url) from bt_notify.freno);end if;
 select * into f from bt_notify.freno for update;
 t:=clock_timestamp();
 delete from bt_notify.freno_pasos where at<t-interval '1 day';
 delete from bt_notify.humanos where at<t-interval '3 days';
 if f.url is null then return jsonb_build_object('need',false);end if;
 if (p->>'human')::boolean then insert into bt_notify.humanos(request_id) values(r) on conflict do nothing;end if;
 persona:=exists(select from bt_notify.humanos h where h.request_id=r);
 activo:=coalesce(f.hasta>t,false) or (select count(*)>=60 or count(*) filter(where at>t-interval '1 hour')>=20 or count(*) filter(where at>t-interval '15 minutes')>=10 from bt_notify.freno_pasos)
  or exists(select from bt_notify.config c where c.d=(t at time zone 'UTC')::date and c.daily>=60);
 if activo and not persona then
  update bt_notify.freno set hasta=t+interval '30 minutes',desde=case when f.hasta>t then f.desde else t end;
  if f.hasta is null or f.hasta<=t then
   begin perform bt_notify.owner_notice('freno','🛡 Freno de reservas activado'||E'\n\nEstán entrando demasiadas reservas de golpe. Desde ahora, quien reserve tiene que comprobar que es una persona.'||E'\n\nLos clientes reales pueden seguir reservando. Se apaga solo a los 30 minutos de calma. Mira las últimas reservas antes de confirmarlas.');exception when others then null;end;
  end if;
  return jsonb_build_object('need',true,'url',f.url);
 end if;
 insert into bt_notify.freno_pasos default values;
 return jsonb_build_object('need',false);
end $$;
revoke all on function public.beditour_brake(jsonb) from public,anon,authenticated;
grant execute on function public.beditour_brake(jsonb) to service_role;

-- Correos: con 60 enviados y el freno activado hoy, lo que queda es para quien se comprobó; las reservas que lo dispararon esperan al día siguiente.
do $do$
declare d text:=pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure); a text:='(channel=''telegram'')=(lane=''telegram'') order by created for update'; 
begin
 if (length(d)-length(replace(d,a,'')))/length(a)<>1 then raise exception 'bt_notify_claim cambió';end if;
 execute replace(d,a,$x$(channel='telegram')=(lane='telegram')
  and (lane='telegram' or c.daily<60 or not exists(select from bt_notify.freno f join public.beditour_reservations b on b.id=jobs.booking
   where f.desde>clock_timestamp()-interval '1 day' and b.created_at>f.desde-interval '1 day' and b.payment_status<>'paid' and not exists(select from bt_notify.humanos h where h.request_id=b.request_id)
    and b.created_at<coalesce(f.hasta,f.desde)))
  order by created for update$x$);
end $do$;
