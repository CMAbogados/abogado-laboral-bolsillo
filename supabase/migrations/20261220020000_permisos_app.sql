-- Las políticas de seguridad (RLS) llaman a funciones del esquema "app".
-- Los usuarios con sesión necesitan permiso para usar ese esquema; sin él,
-- cualquier lectura de empresas o empleados falla con "permission denied for schema app".

grant usage on schema app to authenticated;
grant execute on function app.current_user_id() to authenticated;
grant execute on function app.can_access_company(uuid) to authenticated;
