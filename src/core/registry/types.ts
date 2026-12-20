/**
 * Contrato que cumple cada módulo. El núcleo solo conoce este tipo,
 * nunca el código interno de un módulo.
 */
export type ModuleId = string;

export type ModuleRoute = {
  /** Ruta relativa a /app, p. ej. "/extincion" */
  path: string;
  /** Texto del menú, en español */
  label: string;
  /** Texto corto para la barra inferior del móvil */
  shortLabel?: string;
  /** Icono del menú (nombre de src/shared/ui/icons) */
  icon?: string;
};

export type ModuleManifest = {
  id: ModuleId;
  name: string;
  description: string;
  version: string;
  /** Fase del plan en que se lanza (1 = MVP) */
  phase: 1 | 2 | 3;
  /** Permisos que el módulo necesita del núcleo */
  permissions: string[];
  routes: ModuleRoute[];
  /** Eventos que emite y que escucha */
  events: { emits: string[]; listens: string[] };
};
