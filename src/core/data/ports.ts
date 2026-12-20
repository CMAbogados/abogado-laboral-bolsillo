/**
 * Capa de datos aislada. El resto de la aplicación solo usa estas
 * interfaces; nunca importa Supabase directamente. Si se cambia de
 * proveedor, solo se reescribe el adaptador (p. ej. src/core/data/supabase/).
 */
import type { ModuleId } from "../registry/types";

export type CompanyId = string;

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
