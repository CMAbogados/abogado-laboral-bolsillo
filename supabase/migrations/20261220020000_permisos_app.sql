-- Las políticas de seguridad (RLS) llaman a funciones del esquema "app".
-- Los usuarios con sesión necesitan permiso para usar ese esquema; sin él,
-- cualquier lectura de empresas o empleados falla con "permission denied for schema app".

grant usage on schema app to authenticated;
grant execute on function app.current_user_id() to authenticated;
grant execute on function app.can_access_company(uuid) to authenticated;

-- Permisos de tabla para usuarios con sesión. Row Level Security sigue decidiendo
-- QUÉ filas ve cada uno; esto solo permite el tipo de operación. Nunca a "anon".
grant select on public.advisors, public.advisor_members, public.companies, public.company_members to authenticated;
grant select, insert, update, delete on public.company_modules, public.employees, public.employee_events to authenticated;
grant select, insert on public.audit_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;
