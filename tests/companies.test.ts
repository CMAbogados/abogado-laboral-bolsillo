import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createInMemoryCompaniesStore,
  createInMemoryCompanyModulesStore,
  validateNewCompany,
} from "@/core/data/ports";
import { createSupabaseCompaniesStore } from "@/core/data/supabase/companies";

describe("alta de empresa", () => {
  it("valida nombre y CIF", () => {
    expect(validateNewCompany("Talleres Ruiz, S.L.", "B12345678")).toBeNull();
    expect(validateNewCompany("Talleres Ruiz", "")).toBeNull();
    expect(validateNewCompany("  ", "")).toBe("nombre");
    expect(validateNewCompany("Empresa", "123")).toBe("cif");
  });

  it("en memoria crea la empresa y activa sus módulos", async () => {
    const modules = createInMemoryCompanyModulesStore();
    const companies = createInMemoryCompaniesStore([], modules);
    const id = await companies.create({ name: "Nueva", taxId: null, modules: ["semaforo"] });
    expect(await companies.listMine()).toEqual([{ id, name: "Nueva", taxId: null }]);
    expect(await modules.listEnabled(id)).toEqual(["semaforo"]);
  });

  it("con Supabase crea la empresa en una sola llamada a la base de datos", async () => {
    const calls: unknown[] = [];
    const db = {
      rpc: (fn: string, args: unknown) => {
        calls.push([fn, args]);
        return Promise.resolve({ data: "uuid-1", error: null });
      },
    } as unknown as SupabaseClient;
    const id = await createSupabaseCompaniesStore(db).create({ name: "A", taxId: "B12345678", modules: ["extincion"] });
    expect(id).toBe("uuid-1");
    expect(calls).toEqual([["create_company", { p_name: "A", p_tax_id: "B12345678", p_modules: ["extincion"] }]]);
  });

  it("la función SQL solo la pueden ejecutar usuarios con sesión", () => {
    const sql = readFileSync(join(__dirname, "..", "supabase", "migrations", "20261220010000_alta_empresa.sql"), "utf8");
    expect(sql).toContain("security definer set search_path");
    expect(sql).toContain("from public, anon");
    expect(sql).toContain("to authenticated");
    expect(sql).toContain("app.current_user_id()");
  });
});

describe("permisos del esquema app", () => {
  it("los usuarios con sesión pueden usar las funciones de seguridad", () => {
    const sql = readFileSync(join(__dirname, "..", "supabase", "migrations", "20261220020000_permisos_app.sql"), "utf8");
    expect(sql).toContain("grant usage on schema app to authenticated");
  });
});

describe("permisos de tabla", () => {
  it("los usuarios con sesión tienen permiso sobre las tablas del núcleo y anon no", () => {
    const sql = readFileSync(join(__dirname, "..", "supabase", "migrations", "20261220020000_permisos_app.sql"), "utf8").replace(/--.*$/gm, "");
    expect(sql).toContain("public.companies");
    expect(sql).toContain("public.employees");
    expect(sql).not.toMatch(/to\s+anon/);
  });
});
