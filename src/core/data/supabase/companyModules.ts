import type { SupabaseClient } from "@supabase/supabase-js";
import type { CompanyModulesStore } from "../ports";

/** Adaptador de Supabase para la tabla company_modules. */
export function createSupabaseCompanyModulesStore(db: SupabaseClient): CompanyModulesStore {
  return {
    async listEnabled(companyId) {
      const { data, error } = await db
        .from("company_modules")
        .select("module_id")
        .eq("company_id", companyId)
        .eq("enabled", true);
      if (error) throw new Error(`No se pudieron leer los módulos: ${error.message}`);
      return (data ?? []).map((row) => row.module_id as string);
    },
    async setEnabled(companyId, moduleId, enabled) {
      const { error } = await db
        .from("company_modules")
        .upsert({ company_id: companyId, module_id: moduleId, enabled });
      if (error) throw new Error(`No se pudo cambiar el módulo: ${error.message}`);
    },
  };
}
