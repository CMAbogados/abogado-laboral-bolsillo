import type { ModuleManifest } from "@/core/api";

export const semaforoModule: ModuleManifest = {
  id: "semaforo",
  name: "Semáforo de cumplimiento",
  description: "Estado verde, ámbar o rojo de las obligaciones laborales de la empresa.",
  version: "0.1.0",
  phase: 1,
  permissions: ["company:read"],
  routes: [{ path: "/semaforo", label: "Cumplimiento", shortLabel: "Cumplimiento", icon: "check" }],
  events: { emits: [], listens: [] },
};
