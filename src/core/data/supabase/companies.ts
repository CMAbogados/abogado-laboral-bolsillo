import type { SupabaseClient } from "@supabase/supabase-js";
import type { CompaniesStore } from "../ports";

/** Adaptador de Supabase para empresas. RLS limita la lectura a las del usuario. */
export function createSupabaseCompaniesStore(db: SupabaseClient): CompaniesStore {
  return {
    async listMine() {
      const { data, error } = await db.from("companies").select("id, name, tax_id").order("name");
      if (error) throw new Error("No se pudieron leer las empresas");
      return (data ?? []).map((r) => ({ id: r.id as string, name: r.name as string, taxId: (r.tax_id as string | null) ?? null }));
    },
    async create({ name, taxId, modules }) {
      const { data, error } = await db.rpc("create_company", { p_name: name, p_tax_id: taxId, p_modules: modules });
      if (error || !data) throw new Error("No se pudo crear la empresa");
      return data as string;
    },
  };
}
