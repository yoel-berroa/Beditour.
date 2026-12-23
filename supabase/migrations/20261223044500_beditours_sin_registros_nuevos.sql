-- Solo existe la cuenta del titular. Para añadir otra: quitar este trigger, crearla y volver a ponerlo.
create function beditour_private.no_new_users() returns trigger language plpgsql set search_path to '' as $f$
begin raise exception 'Registro de usuarios cerrado' using errcode='42501'; end $f$;
revoke all on function beditour_private.no_new_users() from public, anon, authenticated, service_role;
create trigger beditour_no_new_users before insert on auth.users for each row execute function beditour_private.no_new_users();
