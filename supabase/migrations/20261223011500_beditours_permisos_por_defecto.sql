-- Lo nuevo que se cree en public nace cerrado: cada función o tabla debe conceder sus permisos de forma explícita.
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
-- La web la llama siempre como anon; una sesión iniciada no la necesita.
revoke execute on function public.beditour_social_signal(uuid,uuid) from authenticated;
