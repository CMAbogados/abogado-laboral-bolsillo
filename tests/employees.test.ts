import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createInMemoryEmployeesStore,
  probationDaysLeft,
  validateNewEmployee,
  type NewEmployee,
} from "@/core/data/ports";
import { createSupabaseEmployeesStore } from "@/core/data/supabase/employees";
import { initials } from "@/shared/text";

const base: NewEmployee = {
  fullName: "Marta López",
  jobTitle: null,
  department: null,
  contractType: null,
  collectiveAgreement: null,
  startDate: null,
  probationEnd: null,
};

describe("plantilla", () => {
  it("valida el alta", () => {
    expect(validateNewEmployee(base)).toBeNull();
    expect(validateNewEmployee({ ...base, fullName: " " })).toBe("nombre");
    expect(validateNewEmployee({ ...base, startDate: "2026-05-10", probationEnd: "2026-05-01" })).toBe("fechas");
    expect(validateNewEmployee({ ...base, contractType: "Otro" })).toBe("contrato");
    expect(validateNewEmployee({ ...base, contractType: "Temporal" })).toBeNull();
  });

  it("avisa del fin del periodo de prueba solo en los últimos 15 días", () => {
    const today = new Date(2026, 11, 20);
    expect(probationDaysLeft({ probationEnd: "2026-12-25", status: "active" }, today)).toBe(5);
    expect(probationDaysLeft({ probationEnd: "2026-12-20", status: "active" }, today)).toBe(0);
    expect(probationDaysLeft({ probationEnd: "2027-02-01", status: "active" }, today)).toBeNull();
    expect(probationDaysLeft({ probationEnd: "2026-12-01", status: "active" }, today)).toBeNull();
    expect(probationDaysLeft({ probationEnd: "2026-12-25", status: "terminated" }, today)).toBeNull();
  });

  it("en memoria separa los empleados por empresa", async () => {
    const store = createInMemoryEmployeesStore();
    const id = await store.create("a", base);
    await store.create("b", { ...base, fullName: "Otra" });
    expect((await store.list("a")).map((e) => e.fullName)).toEqual(["Marta López"]);
    expect(await store.get("b", id)).toBeNull();
    expect((await store.get("a", id))?.status).toBe("active");
  });

  it("con Supabase guarda en snake_case y filtra por empresa", async () => {
    const calls: unknown[] = [];
    const q = {
      insert: (row: unknown) => (calls.push(row), q),
      select: () => q,
      single: () => Promise.resolve({ data: { id: "u1" }, error: null }),
    };
    const db = { from: () => q } as unknown as SupabaseClient;
    const id = await createSupabaseEmployeesStore(db).create("c1", { ...base, startDate: "2026-01-01" });
    expect(id).toBe("u1");
    expect(calls[0]).toMatchObject({ company_id: "c1", full_name: "Marta López", start_date: "2026-01-01", status: "active" });
  });

  it("un id que no es UUID no llega a la base de datos", async () => {
    const db = { from: () => { throw new Error("no debería consultar"); } } as unknown as SupabaseClient;
    expect(await createSupabaseEmployeesStore(db).get("c1", "marta-lopez")).toBeNull();
  });

  it("calcula iniciales", () => {
    expect(initials("Marta López García")).toBe("ML");
    expect(initials("Talleres Ruiz, S.L.")).toBe("TR");
    expect(initials("José de la Fuente")).toBe("JF");
  });
});

describe("representante de los trabajadores", () => {
  it("por defecto no lo es y se guarda si se indica", async () => {
    const store = createInMemoryEmployeesStore();
    const a = await store.create("c", base);
    const b = await store.create("c", { ...base, fullName: "Delegada", workerRepresentative: true });
    expect((await store.get("c", a))?.workerRepresentative).toBe(false);
    expect((await store.get("c", b))?.workerRepresentative).toBe(true);
  });
});
