-- Ficha del empleado: indica si es representante de los trabajadores o delegado sindical.
alter table public.employees
  add column if not exists worker_representative boolean not null default false;
