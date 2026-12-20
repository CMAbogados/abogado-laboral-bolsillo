/**
 * Composición: une el núcleo con los módulos instalados.
 * Provisional: empresa de demostración en memoria hasta conectar Supabase.
 */
import { notFound } from "next/navigation";
import { createInMemoryCompanyModulesStore } from "@/core/data/ports";
import { installedModules, moduleRegistry } from "@/modules";

const DEMO_COMPANY = "demo";

const store = createInMemoryCompanyModulesStore({
  [DEMO_COMPANY]: installedModules.map((m) => m.id),
});

export async function getMenu() {
  const enabled = await store.listEnabled(DEMO_COMPANY);
  return moduleRegistry.menuFor(enabled);
}

export async function getEnabledModules() {
  const enabled = await store.listEnabled(DEMO_COMPANY);
  return moduleRegistry.enabledFor(enabled);
}

/** Si el módulo no está activo para la empresa, la ruta no existe (404). */
export async function requireModule(moduleId: string) {
  const enabled = await store.listEnabled(DEMO_COMPANY);
  if (!enabled.includes(moduleId)) notFound();
}
