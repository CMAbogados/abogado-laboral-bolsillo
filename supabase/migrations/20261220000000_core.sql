-- Núcleo de la plataforma: empresas, gestorías, usuarios, módulos, empleados y auditoría.
-- Postgres estándar. Lo único propio de Supabase es auth.uid(), aislado en app.current_user_id().

create schema if not exists app;

-- Identidad del usuario actual. Para migrar a otro proveedor, solo se cambia esta función.
create or replace function app.current_user_id() returns uuid
language sql stable as $$ select auth.uid() $$;

-- Gestorías (canal principal)
create table public.advisors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.advisor_members (
  advisor_id uuid not null references public.advisors(id) on delete cascade,
  user_id uuid not null,
  role text not null default 'member' check (role in ('owner', 'member')),
  primary key (advisor_id, user_id)
);

-- Empresas cliente
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tax_id text,
  advisor_id uuid references public.advisors(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.company_members (
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  primary key (company_id, user_id)
);

-- ¿Puede el usuario actual acceder a esta empresa? (miembro directo o su gestoría)
create or replace function app.can_access_company(target uuid) returns boolean
language sql stable security definer set search_path = public, app as $$
  select exists (
    select 1 from company_members m
    where m.company_id = target and m.user_id = app.current_user_id()
  ) or exists (
    select 1 from companies c
    join advisor_members a on a.advisor_id = c.advisor_id
    where c.id = target and a.user_id = app.current_user_id()
  );
$$;

-- Módulos activos por empresa
create table public.company_modules (
  company_id uuid not null references public.companies(id) on delete cascade,
  module_id text not null,
  enabled boolean not null default true,
  primary key (company_id, module_id)
);

-- Expediente del empleado (pertenece al núcleo)
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  full_name text not null,
  job_title text,
  department text,
  contract_type text,
  collective_agreement text,
  start_date date,
  probation_end date,
  status text not null default 'active' check (status in ('active', 'sick_leave', 'leave', 'terminated')),
  created_at timestamptz not null default now()
);

create table public.employee_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  kind text not null,
  occurred_on date not null,
  summary text not null,
  sensitive boolean not null default false, -- datos de salud: categoría especial RGPD
  created_at timestamptz not null default now()
);

-- Registro de auditoría (solo inserción)
create table public.audit_log (
  id bigint generated always as identity primary key,
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  at timestamptz not null default now()
);

-- Seguridad por empresa (Row Level Security)
alter table public.advisors enable row level security;
alter table public.advisor_members enable row level security;
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.company_modules enable row level security;
alter table public.employees enable row level security;
alter table public.employee_events enable row level security;
alter table public.audit_log enable row level security;

create policy advisors_read on public.advisors for select
  using (exists (select 1 from public.advisor_members a where a.advisor_id = advisors.id and a.user_id = app.current_user_id()));

create policy advisor_members_read on public.advisor_members for select
  using (user_id = app.current_user_id());

create policy companies_read on public.companies for select
  using (app.can_access_company(id));

create policy company_members_read on public.company_members for select
  using (app.can_access_company(company_id));

create policy company_modules_all on public.company_modules for all
  using (app.can_access_company(company_id)) with check (app.can_access_company(company_id));

create policy employees_all on public.employees for all
  using (app.can_access_company(company_id)) with check (app.can_access_company(company_id));

create policy employee_events_all on public.employee_events for all
  using (app.can_access_company(company_id)) with check (app.can_access_company(company_id));

create policy audit_log_read on public.audit_log for select
  using (app.can_access_company(company_id));
create policy audit_log_insert on public.audit_log for insert
  with check (app.can_access_company(company_id) and user_id = app.current_user_id());

create index on public.employees (company_id);
create index on public.employee_events (employee_id);
create index on public.audit_log (company_id, at desc);
