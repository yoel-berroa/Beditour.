-- Lo que la auditoría de los lunes no puede ver desde fuera: compara los permisos reales con los aprobados.
-- Solo lectura y solo para el servidor. Devuelve una lista de diferencias; vacía si todo sigue igual.
create or replace function public.beditour_security_state() returns jsonb
language sql stable security definer set search_path to '' as $$
with esquemas as (select oid,nspname from pg_catalog.pg_namespace where nspname='public' or nspname like 'bt\_%' or nspname like 'beditour%'),
fn as (select p.oid,n.nspname||'.'||p.proname nombre,p.prosecdef,p.proconfig,n.nspname from pg_catalog.pg_proc p join esquemas n on n.oid=p.pronamespace
 where not exists(select 1 from pg_catalog.pg_depend d where d.objid=p.oid and d.deptype='e')),
hallazgos as (
 select 'Tabla sin protección por filas: '||n.nspname||'.'||c.relname h from pg_catalog.pg_class c join esquemas n on n.oid=c.relnamespace where c.relkind in ('r','p') and not c.relrowsecurity
 union all select 'Función con permisos altos sin ruta fija: '||nombre from fn where prosecdef and not exists(select 1 from unnest(proconfig) x where x like 'search_path=%')
 union all select 'Función nueva abierta a visitantes: '||nombre from fn where nspname='public' and pg_catalog.has_function_privilege('anon',oid,'execute')
  and nombre not in ('public.beditour_social_signal','public.beditour_signal','public.beditour_hit','public.beditour_form_step')
 union all select 'Función nueva abierta a usuarios con cuenta: '||nombre from fn where nspname='public' and pg_catalog.has_function_privilege('authenticated',oid,'execute')
  and not pg_catalog.has_function_privilege('anon',oid,'execute')
  and nombre not in ('public.beditour_admin_access','public.beditour_saona_capacity_status','public.beditour_control_admin','public.beditour_manage','public.beditour_growth','public.bt_notify_manage',
   'public.beditour_social_upload_allowed','public.beditour_social_admin','public.beditour_social_release','public.beditour_devcore_admin','public.bt_notify_dolphin','public.bt_notify_driver','public.bt_notify_driver_list')
 union all select 'Tabla abierta a visitantes: '||n.nspname||'.'||c.relname from pg_catalog.pg_class c join esquemas n on n.oid=c.relnamespace where c.relkind in ('r','p','v','m')
  and pg_catalog.has_schema_privilege('anon',n.oid,'usage') and (pg_catalog.has_any_column_privilege('anon',c.oid,'select') or pg_catalog.has_any_column_privilege('anon',c.oid,'insert') or pg_catalog.has_any_column_privilege('anon',c.oid,'update') or pg_catalog.has_table_privilege('anon',c.oid,'delete'))
 union all select 'Regla de tabla que no exige ser administrador: '||schemaname||'.'||tablename||' · '||policyname from pg_catalog.pg_policies
  where (schemaname in (select nspname from esquemas) or schemaname='storage') and not (roles <@ array['service_role']::name[]) and coalesce(qual,'')||coalesce(with_check,'') !~ '(is_admin|beditour_admin_access|beditour_social_upload_allowed)'
 union all select 'Carpeta de archivos pública: '||id from storage.buckets where public
 union all select 'Hay más de un correo administrador ('||count(*)||')' from beditour_private.admin_emails having count(*)>1
 union all select 'El administrador no tiene la verificación en dos pasos activa' where not exists(select 1 from auth.mfa_factors f join auth.users u on u.id=f.user_id join beditour_private.admin_emails a on a.email=lower(u.email) where f.status='verified'))
select coalesce(jsonb_agg(h order by h),'[]'::jsonb) from hallazgos
$$;
revoke all on function public.beditour_security_state() from public,anon,authenticated;
grant execute on function public.beditour_security_state() to service_role;
