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
