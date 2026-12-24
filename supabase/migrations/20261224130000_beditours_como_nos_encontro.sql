-- «¿Cómo nos encontraste?»: respuesta opcional del cliente al reservar.
alter table public.beditour_reservations add column found_via text, add column found_note text;
alter table public.beditour_reservations
 add constraint beditour_found_via check (found_via in ('facebook','instagram','tiktok','friend','google','maps','chatgpt','claude','other')),
 add constraint beditour_found_note check (found_note is null or (found_via='other' and length(found_note)<=120));
-- El panel lee estas columnas; la política RLS de administrador sigue limitando las filas.
grant select (found_via, found_note) on public.beditour_reservations to authenticated;
-- Los avisos del propietario (Telegram y correo) incluyen la respuesta; los del cliente no.
do $$
declare d text:=pg_get_functiondef('public.bt_notify_claim(text)'::regprocedure);
 a text:='payload=coalesce(payload,(select bt_notify.dolphin_payload(r,j.channel) from public.beditour_reservations r where r.id=j.booking and r.dolphin is not null),datum)';
 b text:='payload=coalesce(payload,coalesce((select bt_notify.dolphin_payload(r,j.channel) from public.beditour_reservations r where r.id=j.booking and r.dolphin is not null),datum)||case when j.channel=''client'' then ''{}''::jsonb else (select jsonb_strip_nulls(jsonb_build_object(''found'',r.found_via,''foundNote'',r.found_note)) from public.beditour_reservations r where r.id=j.booking) end)';
begin
 if (length(d)-length(replace(d,a,'')))<>length(a) then raise exception 'bt_notify_claim distinta de la esperada';end if;
 execute replace(d,a,b);
end $$;
