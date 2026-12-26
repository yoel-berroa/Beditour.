-- El aviso de seguridad (empieza por 🔒) tiene su propio turno diario: no bloquea el de la tasa del dólar.
alter table bt_notify.rate_notices drop constraint rate_notices_kind_check;
alter table bt_notify.rate_notices add constraint rate_notices_kind_check check (kind = any (array['tasa','reservas','guias','seguridad']));
create or replace function bt_notify.rate_report(p_text text) returns text language sql set search_path to '' as $$
 select case when bt_notify.owner_notice(case when p_text like '🔒%' then 'seguridad' else 'tasa' end,p_text) is null then 'ya enviado hoy' else 'en camino' end $$;
