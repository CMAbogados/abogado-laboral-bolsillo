/**
 * Datos de demostración (ficticios) hasta conectar la base de datos.
 * Se sustituirán por lecturas a través de la capa de datos del núcleo.
 */
export const demoCompany = { name: "Talleres Ruiz, S.L.", people: 34, userName: "Ana", initials: "AR" };

export type { Light } from "@/shared/ui/parts";
import type { Light } from "@/shared/ui/parts";

export const demoObligations: { name: string; light: Light; status: string }[] = [
  { name: "Política de desconexión digital", light: "red", status: "Falta" },
  { name: "Protocolo de acoso", light: "amber", status: "Revisar" },
  { name: "Registro horario", light: "green", status: "Al día" },
  { name: "Calendario laboral", light: "green", status: "Al día" },
];

export type DemoEmployee = {
  id: string;
  name: string;
  initials: string;
  role: string;
  status: string;
  contract: string;
  agreement: string;
  schedule: string;
  alert?: string;
  history: { title: string; detail: string }[];
  documents: string[];
};

export const demoEmployees: DemoEmployee[] = [
  {
    id: "marta-lopez",
    name: "Marta López",
    initials: "ML",
    role: "Administrativa · Oficina",
    status: "En alta",
    contract: "Indefinido, jornada completa",
    agreement: "Oficinas y despachos",
    schedule: "L–V, 8:00 a 16:00",
    alert: "El periodo de prueba termina en 5 días.",
    history: [
      { title: "Retraso reiterado (3 días)", detail: "Registro horario · semana pasada" },
      { title: "Permiso por asuntos propios", detail: "1 día · aprobado" },
      { title: "Firma del contrato", detail: "Documento guardado" },
    ],
    documents: ["Contrato.pdf", "Nóminas (3)", "Correos relevantes (2)"],
  },
  {
    id: "juan-perez",
    name: "Juan Pérez",
    initials: "JP",
    role: "Mecánico · Taller",
    status: "De baja",
    contract: "Indefinido, jornada completa",
    agreement: "Metal de la provincia",
    schedule: "L–V, 7:00 a 15:00",
    history: [{ title: "Baja por incapacidad temporal", detail: "Día 120" }],
    documents: ["Contrato.pdf", "Partes de baja"],
  },
];

export const demoToday = [
  { title: "Periodo de prueba de Marta López", detail: "Termina en 5 días · decide si continúa", href: "/plantilla/marta-lopez", icon: "clock", tone: "warn" as const },
  { title: "Baja médica de Juan Pérez", detail: "Día 120 · revisa los próximos pasos", href: "/plantilla/juan-perez", icon: "heart", tone: "navy" as const },
];

export const demoCases: { title: string; status: string; light: Light }[] = [
  { title: "Sanción · Pedro Gil", status: "Borrador", light: "amber" },
  { title: "Despido · Luis Mora", status: "Con el abogado", light: "red" },
  { title: "Acuerdo · Sara Vidal", status: "Firmado", light: "green" },
];
