import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseCompanyModulesStore } from "@/core/data/supabase/companyModules";

/** Cliente falso mínimo que imita la cadena from().select().eq().eq() */
function fakeClient(rows: { module_id: string }[], calls: unknown[]) {
  const query = {
    select: () => query,
    eq: (col: string, val: unknown) => {
      calls.push([col, val]);
      return query;
    },
    then: (resolve: (v: unknown) => void) => resolve({ data: rows, error: null }),
    upsert: (row: unknown) => {
      calls.push(row);
      return Promise.resolve({ error: null });
    },
  };
  return { from: () => query } as unknown as SupabaseClient;
}

describe("adaptador de Supabase", () => {
  it("lee los módulos activos de la empresa", async () => {
    const calls: unknown[] = [];
    const store = createSupabaseCompanyModulesStore(fakeClient([{ module_id: "extincion" }], calls));
    expect(await store.listEnabled("e1")).toEqual(["extincion"]);
    expect(calls).toContainEqual(["company_id", "e1"]);
    expect(calls).toContainEqual(["enabled", true]);
  });

  it("activa un módulo con upsert", async () => {
    const calls: unknown[] = [];
    const store = createSupabaseCompanyModulesStore(fakeClient([], calls));
    await store.setEnabled("e1", "semaforo", true);
    expect(calls).toContainEqual({ company_id: "e1", module_id: "semaforo", enabled: true });
  });
});
