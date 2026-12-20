-- Alta de empresa tras el primer acceso: crea la empresa, hace propietario
-- al usuario actual y activa los módulos indicados, todo en una transacción.
-- Postgres estándar (plpgsql). Se llama desde la capa de datos del núcleo.

create or replace function public.create_company(p_name text, p_tax_id text, p_modules text[])
returns uuid
language plpgsql security definer set search_path = public, app as $$
declare
  uid uuid := app.current_user_id();
  new_id uuid;
begin
  if uid is null then
    raise exception 'Sesión requerida';
  end if;
  if coalesce(length(trim(p_name)), 0) = 0 or length(p_name) > 200 then
    raise exception 'Nombre de empresa no válido';
  end if;
  -- Límite prudente contra abusos: 50 empresas creadas por usuario.
  if (select count(*) from company_members where user_id = uid and role = 'owner') >= 50 then
    raise exception 'Límite de empresas alcanzado';
  end if;

  insert into companies (name, tax_id)
  values (trim(p_name), nullif(upper(trim(coalesce(p_tax_id, ''))), ''))
  returning id into new_id;

  insert into company_members (company_id, user_id, role) values (new_id, uid, 'owner');

  insert into company_modules (company_id, module_id, enabled)
  select new_id, m, true from unnest(coalesce(p_modules, '{}')) as m
  on conflict do nothing;

  return new_id;
end;
$$;

revoke all on function public.create_company(text, text, text[]) from public, anon;
grant execute on function public.create_company(text, text, text[]) to authenticated;
