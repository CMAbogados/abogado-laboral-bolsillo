/**
 * Capa de datos aislada. El resto de la aplicación solo usa estas
 * interfaces; nunca importa Supabase directamente. Si se cambia de
 * proveedor, solo se reescribe el adaptador (p. ej. src/core/data/supabase/).
 */
import type { ModuleId } from "../registry/types";

export type CompanyId = string;

export type Company = { id: CompanyId; name: string; taxId: string | null };

export type NewCompany = { name: string; taxId: string | null; modules: ModuleId[] };

export interface CompaniesStore {
  /** Empresas a las que el usuario actual tiene acceso (propias o de su gestoría). */
  listMine(): Promise<Company[]>;
  /** Crea la empresa, hace propietario al usuario actual y activa los módulos. */
  create(input: NewCompany): Promise<CompanyId>;
}

export interface CompanyModulesStore {
  /** Ids de módulos activos para la empresa (tabla company_modules). */
  listEnabled(companyId: CompanyId): Promise<ModuleId[]>;
  setEnabled(companyId: CompanyId, moduleId: ModuleId, enabled: boolean): Promise<void>;
}

/** Adaptador en memoria para desarrollo y tests, sin base de datos. */
export function createInMemoryCompanyModulesStore(
  initial: Record<CompanyId, ModuleId[]> = {},
): CompanyModulesStore {
  const state = new Map<CompanyId, Set<ModuleId>>(
    Object.entries(initial).map(([k, v]) => [k, new Set(v)]),
  );
  return {
    async listEnabled(companyId) {
      return [...(state.get(companyId) ?? [])];
    },
    async setEnabled(companyId, moduleId, enabled) {
      const set = state.get(companyId) ?? new Set<ModuleId>();
      if (enabled) set.add(moduleId);
      else set.delete(moduleId);
      state.set(companyId, set);
    },
  };
}

export function createInMemoryCompaniesStore(
  initial: Company[],
  modules: CompanyModulesStore,
): CompaniesStore {
  const companies = [...initial];
  return {
    async listMine() {
      return [...companies];
    },
    async create({ name, taxId, modules: ids }) {
      const id = `c${companies.length + 1}`;
      companies.push({ id, name, taxId });
      for (const m of ids) await modules.setEnabled(id, m, true);
      return id;
    },
  };
}

/** Normaliza y valida los datos del alta. Devuelve un mensaje de error o null. */
export function validateNewCompany(name: string, taxId: string): string | null {
  if (!name.trim() || name.trim().length > 200) return "nombre";
  // NIF/CIF español: letra o dígito + 7 dígitos + letra o dígito (validación de formato).
  if (taxId.trim() && !/^[A-Z0-9]\d{7}[A-Z0-9]$/i.test(taxId.trim())) return "cif";
  return null;
}

// ---- Expediente del empleado (núcleo) ----

export type EmployeeStatus = "active" | "sick_leave" | "leave" | "terminated";

export type Employee = {
  id: string;
  companyId: CompanyId;
  fullName: string;
  jobTitle: string | null;
  department: string | null;
  contractType: string | null;
  collectiveAgreement: string | null;
  /** Fechas en formato AAAA-MM-DD. */
  startDate: string | null;
  probationEnd: string | null;
  status: EmployeeStatus;
  /** Representante legal de los trabajadores o delegado sindical (más garantías ante sanciones y despidos). */
  workerRepresentative: boolean;
};

export type NewEmployee = Omit<Employee, "id" | "companyId" | "status" | "workerRepresentative"> & {
  status?: EmployeeStatus;
  workerRepresentative?: boolean;
};

export interface EmployeesStore {
  list(companyId: CompanyId): Promise<Employee[]>;
  get(companyId: CompanyId, id: string): Promise<Employee | null>;
  create(companyId: CompanyId, input: NewEmployee): Promise<string>;
}

export function createInMemoryEmployeesStore(initial: Employee[] = []): EmployeesStore {
  const rows = [...initial];
  let seq = 0;
  return {
    async list(companyId) {
      return rows.filter((e) => e.companyId === companyId).sort((a, b) => a.fullName.localeCompare(b.fullName, "es"));
    },
    async get(companyId, id) {
      return rows.find((e) => e.companyId === companyId && e.id === id) ?? null;
    },
    async create(companyId, input) {
      const id = `e${++seq}-${Date.now().toString(36)}`;
      rows.push({ ...input, id, companyId, status: input.status ?? "active", workerRepresentative: input.workerRepresentative ?? false });
      return id;
    },
  };
}

export const CONTRACT_TYPES = [
  "Indefinido, jornada completa",
  "Indefinido, tiempo parcial",
  "Fijo discontinuo",
  "Temporal",
  "Formativo",
] as const;

export const STATUS_LABELS: Record<EmployeeStatus, string> = {
  active: "En alta",
  sick_leave: "De baja",
  leave: "Excedencia o permiso",
  terminated: "Ya no trabaja aquí",
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Valida el alta de un empleado. Devuelve el campo erróneo o null. */
export function validateNewEmployee(e: NewEmployee): string | null {
  if (!e.fullName.trim() || e.fullName.length > 150) return "nombre";
  if (e.startDate && !DATE.test(e.startDate)) return "fechas";
  if (e.probationEnd && !DATE.test(e.probationEnd)) return "fechas";
  if (e.startDate && e.probationEnd && e.probationEnd < e.startDate) return "fechas";
  if (e.contractType && !(CONTRACT_TYPES as readonly string[]).includes(e.contractType)) return "contrato";
  for (const v of [e.jobTitle, e.department, e.collectiveAgreement]) if (v && v.length > 150) return "largo";
  return null;
}

/** Días que faltan para que acabe el periodo de prueba, si acaba en los próximos 15 días. */
export function probationDaysLeft(e: Pick<Employee, "probationEnd" | "status">, today: Date): number | null {
  if (!e.probationEnd || e.status === "terminated") return null;
  const end = Date.UTC(+e.probationEnd.slice(0, 4), +e.probationEnd.slice(5, 7) - 1, +e.probationEnd.slice(8, 10));
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((end - now) / 86_400_000);
  return days >= 0 && days <= 15 ? days : null;
}
