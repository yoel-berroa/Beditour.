-- Encadena las tandas de avisos: al terminar una y quedar avisos vencidos, arranca otra sin esperar al minuto.
create or replace function bt_notify.chain(ticket uuid, report jsonb) returns void language plpgsql security definer set search_path to '' as $f$
begin
 if report ? 'error' or not coalesce(report ? 'results',false) or (report->'results') @> '["error"]'::jsonb then return; end if;
 perform pg_catalog.pg_advisory_xact_lock(20261225,1);
 if not exists(select from bt_notify.jobs where state in ('pending','sending','quota') and due<=clock_timestamp()) then return; end if;
 -- Una sola cadena a la vez, con tope de 60 tandas por minuto.
 if exists(select from bt_notify.calls where kind='drain' and id<>ticket and result is null and made>clock_timestamp()-interval '20 seconds') then return; end if;
 if (select count(*) from bt_notify.calls where kind='drain' and made>clock_timestamp()-interval '1 minute')>=60 then return; end if;
 perform bt_notify.wake('drain');
exception when others then raise warning 'chain: %',sqlerrm;
end $f$;
revoke all on function bt_notify.chain(uuid,jsonb) from public;
grant execute on function bt_notify.chain(uuid,jsonb) to service_role;

create or replace function public.bt_notify_call(ticket uuid, report jsonb default null::jsonb) returns jsonb language plpgsql set search_path to '' as $f$
declare k text; owner_mail text;
begin
 if report is not null then
  update bt_notify.calls set result=report where id=ticket and claimed is not null and result is null returning kind into k;
  if k='drain' then perform bt_notify.chain(ticket,report); end if;
  return null;
 end if;
 update bt_notify.calls set claimed=now() where id=ticket and made>now()-interval '3 minutes' and claimed is null returning kind into k;
 if not found then return null; end if;
 owner_mail:=bt_notify.owner_email();
 return jsonb_build_object('kind',k,'email',owner_mail);
end $f$;

-- Si ya hay 3 tandas en marcha no se lanzan más: evita que Resend rechace por exceso de velocidad.
create or replace function bt_notify.on_insert() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
 if (select active from bt_notify.config) then
  perform bt_notify.enqueue(new.id);
  begin
   if (select count(*) from bt_notify.calls where kind='drain' and result is null and made>clock_timestamp()-interval '20 seconds')<3 then perform bt_notify.wake('drain'); end if;
  exception when others then null; end;
 end if;
 return new;
exception when others then return new;
end $f$;
