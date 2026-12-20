import type { ModuleId, ModuleManifest, ModuleRoute } from "./types";

/**
 * Registro de módulos. Recibe los manifiestos instalados desde fuera
 * (src/modules/index.ts), así el núcleo no depende de ningún módulo.
 */
export function createModuleRegistry(installed: ModuleManifest[]) {
  const byId = new Map<ModuleId, ModuleManifest>();
  for (const manifest of installed) {
    if (byId.has(manifest.id)) {
      throw new Error(`Módulo duplicado: ${manifest.id}`);
    }
    byId.set(manifest.id, manifest);
  }

  /** Módulos activos para una empresa. Ignora ids que ya no están instalados. */
  function enabledFor(enabledIds: ModuleId[]): ModuleManifest[] {
    return enabledIds
      .map((id) => byId.get(id))
      .filter((m): m is ModuleManifest => m !== undefined);
  }

  /** Entradas de menú de los módulos activos. */
  function menuFor(enabledIds: ModuleId[]): ModuleRoute[] {
    return enabledFor(enabledIds).flatMap((m) => m.routes);
  }

  return {
    all: () => [...byId.values()],
    get: (id: ModuleId) => byId.get(id),
    enabledFor,
    menuFor,
  };
}

export type ModuleRegistry = ReturnType<typeof createModuleRegistry>;
