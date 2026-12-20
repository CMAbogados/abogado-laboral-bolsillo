/**
 * Lista de módulos instalados. Para quitar un módulo de la plataforma,
 * basta con borrarlo de esta lista (y su carpeta).
 */
import { createModuleRegistry } from "@/core/registry/registry";
import { extincionModule } from "./extincion/module";
import { semaforoModule } from "./semaforo/module";

export const installedModules = [extincionModule, semaforoModule];

export const moduleRegistry = createModuleRegistry(installedModules);
