/**
 * Reglas del expediente contradictorio y del coste de un despido disciplinario.
 * Criterios pendientes de validar por CM Abogados: están juntos aquí para ajustarlos fácilmente.
 */

export type Riesgo = "bajo" | "medio" | "alto";

/** Días hábiles recomendados para alegaciones (salvo que el convenio fije otro plazo). */
export const DIAS_RECOMENDADOS = 3;
/** Por debajo de este número de días hábiles, el riesgo es medio. Con 0 (mismo día), alto. */
export const DIAS_MINIMOS = 2;
/** Plazo para sancionar faltas muy graves desde que la empresa conoce los hechos (días naturales). */
export const PRESCRIPCION_DIAS = 60;
/** Y, en todo caso, desde que se cometieron (meses). */
export const PRESCRIPCION_MESES = 6;
/** Fecha desde la que se aplica la indemnización de 33 días por año. */
const REFORMA_2012 = "2012-02-12";

const DAY = 86_400_000;
const utc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Fecha límite sumando días hábiles (lunes a viernes; no descuenta festivos). */
export function sumarDiasHabiles(desde: string, dias: number): string {
  let t = utc(desde);
  let n = 0;
  while (n < dias) {
    t += DAY;
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) n++;
  }
  return iso(t);
}

export function riesgoPlazo(dias: number, convenioDias?: number | null): { riesgo: Riesgo; mensaje: string } {
  if (convenioDias && dias < convenioDias)
    return { riesgo: "alto", mensaje: `Tu convenio fija ${convenioDias} días. Si das menos, el expediente no sería válido.` };
  if (dias <= 0)
    return {
      riesgo: "alto",
      mensaje:
        "Dar solo el mismo día es arriesgado: un juez puede entender que la persona no tuvo una oportunidad real de defenderse. Te recomendamos al menos 3 días hábiles.",
    };
  if (dias < DIAS_MINIMOS)
    return { riesgo: "medio", mensaje: "Es un plazo corto. Te recomendamos dar al menos 3 días hábiles." };
  if (dias < DIAS_RECOMENDADOS) return { riesgo: "medio", mensaje: "Plazo ajustado. Lo recomendable son 3 días hábiles." };
  return { riesgo: "bajo", mensaje: "Plazo adecuado." };
}

/** Riesgo de que la falta ya no se pueda sancionar por haber pasado demasiado tiempo. */
export function riesgoPrescripcion(conocimiento: string, hechos: string | null, hoy: string): { riesgo: Riesgo; mensaje: string; diasRestantes: number } {
  const restantes = Math.floor((utc(conocimiento) + PRESCRIPCION_DIAS * DAY - utc(hoy)) / DAY);
  if (hechos) {
    const d = new Date(utc(hechos));
    d.setUTCMonth(d.getUTCMonth() + PRESCRIPCION_MESES);
    if (d.getTime() < utc(hoy))
      return { riesgo: "alto", diasRestantes: restantes, mensaje: "Han pasado más de 6 meses desde los hechos: probablemente ya no se puedan sancionar. Consulta al abogado." };
  }
  if (restantes < 0)
    return { riesgo: "alto", diasRestantes: restantes, mensaje: "Han pasado más de 60 días desde que la empresa conoció los hechos: probablemente ya no se puedan sancionar. Consulta al abogado." };
  if (restantes <= 15)
    return { riesgo: "medio", diasRestantes: restantes, mensaje: `Quedan ${restantes} días para que los hechos ya no se puedan sancionar. Actúa cuanto antes.` };
  return { riesgo: "bajo", diasRestantes: restantes, mensaje: `Quedan ${restantes} días para poder sancionar estos hechos.` };
}

export type Respuesta = "si" | "no" | "nose";

/** Situaciones que pueden hacer que un despido se declare nulo (readmisión obligatoria). */
export const PREGUNTAS_NULIDAD = [
  { id: "embarazo", texto: "¿Está embarazada, o ha tenido un hijo, adoptado o acogido en los últimos 12 meses?" },
  { id: "conciliacion", texto: "¿Ha pedido o disfruta de reducción de jornada, adaptación de horario, excedencia o permisos por cuidado de familiares?" },
  { id: "baja", texto: "¿Está de baja médica o ha tenido bajas recientes?" },
  { id: "reclamacion", texto: "¿Ha reclamado algo a la empresa recientemente (por escrito, ante Inspección o en el juzgado)?" },
  { id: "representante", texto: "¿Es representante de los trabajadores, delegado sindical, candidato o está afiliado a un sindicato?" },
  { id: "acoso", texto: "¿Ha denunciado acoso o discriminación, o ha participado como testigo?" },
  { id: "discapacidad", texto: "¿Tiene alguna discapacidad o enfermedad conocida por la empresa?" },
  { id: "violencia", texto: "¿Es víctima de violencia de género o sexual?" },
] as const;

export type PreguntaNulidad = (typeof PREGUNTAS_NULIDAD)[number]["id"];

export function riesgoNulidad(respuestas: Partial<Record<PreguntaNulidad, Respuesta>>): { riesgo: Riesgo; motivos: PreguntaNulidad[]; dudas: PreguntaNulidad[] } {
  const motivos = PREGUNTAS_NULIDAD.map((p) => p.id).filter((id) => respuestas[id] === "si");
  const dudas = PREGUNTAS_NULIDAD.map((p) => p.id).filter((id) => respuestas[id] === "nose");
  return { riesgo: motivos.length ? "alto" : dudas.length ? "medio" : "bajo", motivos, dudas };
}

/** Meses entre dos fechas; una fracción de mes cuenta como mes completo. */
export function mesesProrrateados(desde: string, hasta: string): number {
  if (utc(hasta) <= utc(desde)) return 0;
  const a = new Date(utc(desde));
  const b = new Date(utc(hasta));
  let meses = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (b.getUTCDate() > a.getUTCDate()) meses += 1;
  return Math.max(meses, 0);
}

export type Indemnizacion = { dias: number; importe: number; salarioDia: number; salarioMes: number; topeAplicado: boolean };

/**
 * Indemnización por despido improcedente: 33 días de salario por año trabajado (máximo 24 mensualidades).
 * Contratos anteriores al 12/02/2012: 45 días por año hasta esa fecha (régimen transitorio).
 */
export function indemnizacionImprocedente(alta: string, despido: string, salarioAnual: number): Indemnizacion {
  const salarioDia = salarioAnual / 365;
  const antes = utc(alta) < utc(REFORMA_2012);
  const mesesA = antes ? mesesProrrateados(alta, REFORMA_2012) : 0;
  const mesesB = mesesProrrateados(antes ? REFORMA_2012 : alta, despido);
  const diasA = (45 * mesesA) / 12;
  const diasB = (33 * mesesB) / 12;
  let dias: number;
  let topeAplicado = false;
  if (!antes) {
    dias = Math.min(diasB, 720);
    topeAplicado = diasB > 720;
  } else if (diasA > 720) {
    dias = Math.min(diasA, 1260);
    topeAplicado = true;
  } else {
    dias = Math.min(diasA + diasB, 720);
    topeAplicado = diasA + diasB > 720;
  }
  const r = (n: number) => Math.round(n * 100) / 100;
  return { dias: r(dias), importe: r(dias * salarioDia), salarioDia: r(salarioDia), salarioMes: r(salarioAnual / 12), topeAplicado };
}

export function eur(n: number): string {
  return n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions);
}
