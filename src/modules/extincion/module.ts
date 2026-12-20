import type { ModuleManifest } from "@/core/api";

export const extincionModule: ModuleManifest = {
  id: "extincion",
  name: "Extinción y disciplina",
  description: "Periodo de prueba, sanciones y despidos con análisis de riesgos y cartas.",
  version: "0.1.0",
  phase: 1,
  permissions: ["employees:read", "documents:write"],
  routes: [{ path: "/extincion", label: "Extinción y disciplina", shortLabel: "Casos", icon: "briefcase" }],
  events: { emits: ["extincion.caso_escalado"], listens: [] },
};
