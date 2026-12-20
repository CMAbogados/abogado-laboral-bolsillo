import { describe, expect, it } from "vitest";
import { createModuleRegistry } from "@/core/registry/registry";
import { createInMemoryCompanyModulesStore } from "@/core/data/ports";
import type { ModuleManifest } from "@/core/api";

const mod = (id: string): ModuleManifest => ({
  id,
  name: id,
  description: "",
  version: "0.1.0",
  phase: 1,
  permissions: [],
  routes: [{ path: `/${id}`, label: id }],
  events: { emits: [], listens: [] },
});

describe("registro de módulos", () => {
  it("devuelve solo los módulos activos de la empresa", () => {
    const registry = createModuleRegistry([mod("a"), mod("b")]);
    expect(registry.enabledFor(["b"]).map((m) => m.id)).toEqual(["b"]);
    expect(registry.menuFor(["a"])).toEqual([{ path: "/a", label: "a" }]);
  });

  it("ignora módulos activados que ya no están instalados", () => {
    const registry = createModuleRegistry([mod("a")]);
    expect(registry.enabledFor(["a", "eliminado"]).map((m) => m.id)).toEqual(["a"]);
  });

  it("rechaza módulos duplicados", () => {
    expect(() => createModuleRegistry([mod("a"), mod("a")])).toThrow();
  });
});

describe("activación por empresa", () => {
  it("activa y desactiva módulos sin afectar a otras empresas", async () => {
    const store = createInMemoryCompanyModulesStore({ e1: ["a"], e2: ["a"] });
    await store.setEnabled("e1", "a", false);
    await store.setEnabled("e1", "b", true);
    expect(await store.listEnabled("e1")).toEqual(["b"]);
    expect(await store.listEnabled("e2")).toEqual(["a"]);
  });
});
