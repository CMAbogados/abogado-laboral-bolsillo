import type { SupabaseClient } from "@supabase/supabase-js";
import type { Employee, EmployeesStore } from "../ports";

const COLUMNS =
  "id, company_id, full_name, job_title, department, contract_type, collective_agreement, start_date, probation_end, status, worker_representative";

type Row = Record<string, unknown>;

function toEmployee(r: Row): Employee {
  const s = (k: string) => (r[k] as string | null) ?? null;
  return {
    id: r.id as string,
    companyId: r.company_id as string,
    fullName: r.full_name as string,
    jobTitle: s("job_title"),
    department: s("department"),
    contractType: s("contract_type"),
    collectiveAgreement: s("collective_agreement"),
    startDate: s("start_date"),
    probationEnd: s("probation_end"),
    status: r.status as Employee["status"],
    workerRepresentative: r.worker_representative === true,
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Adaptador de Supabase para el expediente del empleado. RLS limita a las empresas del usuario. */
export function createSupabaseEmployeesStore(db: SupabaseClient): EmployeesStore {
  return {
    async list(companyId) {
      const { data, error } = await db.from("employees").select(COLUMNS).eq("company_id", companyId).order("full_name");
      if (error) throw new Error("No se pudo leer la plantilla");
      return (data ?? []).map(toEmployee);
    },
    async get(companyId, id) {
      if (!UUID.test(id)) return null;
      const { data, error } = await db.from("employees").select(COLUMNS).eq("company_id", companyId).eq("id", id).maybeSingle();
      if (error) throw new Error("No se pudo leer el empleado");
      return data ? toEmployee(data) : null;
    },
    async create(companyId, e) {
      const { data, error } = await db
        .from("employees")
        .insert({
          company_id: companyId,
          full_name: e.fullName,
          job_title: e.jobTitle,
          department: e.department,
          contract_type: e.contractType,
          collective_agreement: e.collectiveAgreement,
          start_date: e.startDate,
          probation_end: e.probationEnd,
          status: e.status ?? "active",
          worker_representative: e.workerRepresentative ?? false,
        })
        .select("id")
        .single();
      if (error || !data) throw new Error("No se pudo guardar el empleado");
      return data.id as string;
    },
  };
}
