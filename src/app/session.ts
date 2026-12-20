/**
 * Composición: une el núcleo con los módulos instalados.
 * Provisional: empresa de demostración en memoria hasta conectar Supabase.
 */
import { notFound } from "next/navigation";
import { createInMemoryCompanyModulesStore } from "@/core/data/ports";
import { installedModules, moduleRegistry } from "@/modules";
import type { NavItem } from "@/shared/ui/AppShell";

const DEMO_COMPANY = "demo";

const store = createInMemoryCompanyModulesStore({
  [DEMO_COMPANY]: installedModules.map((m) => m.id),
});

/** Menú: secciones del núcleo + las de los módulos activos + el abogado. */
export async function getNav(): Promise<NavItem[]> {
  const enabled = await store.listEnabled(DEMO_COMPANY);
  return [
    { path: "/", label: "Inicio", icon: "home" },
    { path: "/plantilla", label: "Plantilla", icon: "people" },
    ...moduleRegistry.menuFor(enabled),
    { path: "/abogado", label: "Abogado", icon: "scale" },
  ];
}

export async function isModuleEnabled(moduleId: string) {
  const enabled = await store.listEnabled(DEMO_COMPANY);
  return enabled.includes(moduleId);
}

/** Si el módulo no está activo para la empresa, la ruta no existe (404). */
export async function requireModule(moduleId: string) {
  if (!(await isModuleEnabled(moduleId))) notFound();
}
