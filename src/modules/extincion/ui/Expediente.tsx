"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/shared/ui/icons";
import {
  DIAS_RECOMENDADOS,
  PREGUNTAS_NULIDAD,
  eur,
  indemnizacionImprocedente,
  riesgoNulidad,
  riesgoPlazo,
  riesgoPrescripcion,
  sumarDiasHabiles,
  type PreguntaNulidad,
  type Respuesta,
  type Riesgo,
} from "../logic/expediente";
import { inicioExpediente, rellenar } from "../templates/inicio-expediente";

export type PersonaExpediente = { id: string; name: string; startDate: string | null };

const PASOS = ["Cómo funciona", "Los hechos", "Riesgo de nulidad", "Coste", "Carta"];

const tono: Record<Riesgo, { caja: string; punto: string; etiqueta: string }> = {
  bajo: { caja: "bg-ok-soft text-ok", punto: "bg-[#3d9a6a]", etiqueta: "Riesgo bajo" },
  medio: { caja: "bg-warn-soft text-[#5c3d00]", punto: "bg-[#e0a526]", etiqueta: "Riesgo medio" },
  alto: { caja: "bg-risk-soft text-risk", punto: "bg-[#d64545]", etiqueta: "Riesgo alto" },
};

const input = "min-h-12 w-full rounded-2xl border border-[#ddd5c6] bg-white px-4 text-base";
const fechaLarga = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });

function Aviso({ riesgo, children }: { riesgo: Riesgo; children: React.ReactNode }) {
  return (
    <div role={riesgo === "bajo" ? "status" : "alert"} className={`flex gap-2.5 rounded-2xl p-4 text-sm leading-relaxed ${tono[riesgo].caja}`}>
      <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${tono[riesgo].punto}`} />
      <span>{children}</span>
    </div>
  );
}

/** Asistente de inicio de expediente contradictorio. Todo se calcula en el navegador; no se envía nada. */
export function Expediente({
  personas,
  empresa,
  hoy,
  personaInicial,
}: {
  personas: PersonaExpediente[];
  empresa: string;
  hoy: string;
  personaInicial?: string;
}) {
  const [paso, setPaso] = useState(0);
  const inicial = personas.find((p) => p.id === personaInicial || p.name === personaInicial);
  const [personaId, setPersonaId] = useState(inicial?.id ?? "");
  const [nombreLibre, setNombreLibre] = useState(inicial ? "" : personaInicial ?? "");
  const [obligatorio, setObligatorio] = useState({ representante: false, convenio: false });
  const [convenioDias, setConvenioDias] = useState("");
  const [hechos, setHechos] = useState("");
  const [conocimiento, setConocimiento] = useState(hoy);
  const [fechaHechos, setFechaHechos] = useState("");
  const [entrega, setEntrega] = useState(hoy);
  const [dias, setDias] = useState(DIAS_RECOMENDADOS);
  const [respuestas, setRespuestas] = useState<Partial<Record<PreguntaNulidad, Respuesta>>>({});
  const persona = personas.find((p) => p.id === personaId);
  const [alta, setAlta] = useState(persona?.startDate ?? "");
  const [salario, setSalario] = useState("");
  const [lugar, setLugar] = useState("");
  const [copiado, setCopiado] = useState(false);

  const nombre = persona?.name ?? nombreLibre;
  const plazo = riesgoPlazo(dias, convenioDias ? Number(convenioDias) : null);
  const prescripcion = conocimiento ? riesgoPrescripcion(conocimiento, fechaHechos || null, hoy) : null;
  const nulidad = riesgoNulidad(respuestas);
  const limite = sumarDiasHabiles(entrega, dias);
  const coste = useMemo(
    () => (alta && Number(salario) > 0 ? indemnizacionImprocedente(alta, entrega, Number(salario)) : null),
    [alta, salario, entrega],
  );
  const carta = rellenar(inicioExpediente, {
    empresa,
    lugar,
    fecha: entrega ? fechaLarga(entrega) : "",
    trabajador: nombre,
    hechos,
    dias: String(dias),
    fecha_limite: fechaLarga(limite),
  });
  const riesgoGlobal: Riesgo = [plazo.riesgo, prescripcion?.riesgo ?? "bajo", nulidad.riesgo].includes("alto")
    ? "alto"
    : [plazo.riesgo, prescripcion?.riesgo, nulidad.riesgo].includes("medio")
      ? "medio"
      : "bajo";

  const elegirPersona = (id: string) => {
    setPersonaId(id);
    setAlta(personas.find((p) => p.id === id)?.startDate ?? "");
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 pb-28 lg:pb-0">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Link href="/extincion" aria-label="Cerrar" className="-ml-2.5 flex size-11 items-center text-navy">
            <Icon name="close" className="size-[22px]" />
          </Link>
          <span className="text-[13px] text-muted">
            Paso {paso + 1} de {PASOS.length} · {PASOS[paso]}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {PASOS.map((p, i) => (
            <span key={p} className={`h-1 rounded ${i <= paso ? "bg-navy" : "bg-[#e3dccd]"}`} />
          ))}
        </div>
      </div>

      {paso === 0 && (
        <section className="flex flex-col gap-5">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">Antes de despedir: escuchar su versión</h1>
          <div className="flex flex-col gap-4 text-[15px] leading-relaxed">
            <p>
              <strong>Qué es.</strong> Una carta en la que le cuentas a la persona qué hechos se le atribuyen y le das unos días para que explique su versión por escrito. Después, la empresa decide.
            </p>
            <p>
              <strong>Por qué hacerlo.</strong> Es obligatorio si es representante de los trabajadores o delegado sindical, o si lo exige vuestro convenio. En los demás casos es muy recomendable: demuestra que la empresa ha actuado con rigor y protege el despido si acaba en juicio.
            </p>
            <p>
              <strong>Cuántos días.</strong> Recomendamos dar {DIAS_RECOMENDADOS} días hábiles, salvo que el convenio diga otra cosa. Darle solo unas horas puede hacer que un juez entienda que no tuvo una oportunidad real de defenderse.
            </p>
            <p>
              <strong>Si no se hace cuando es obligatorio.</strong> Aunque los hechos sean ciertos, el despido podría declararse improcedente o incluso nulo. La empresa tendría que pagar una indemnización o readmitir a la persona.
            </p>
            <p>
              <strong>No esperes demasiado.</strong> Las faltas muy graves solo pueden sancionarse durante un tiempo limitado desde que la empresa las conoce.
            </p>
          </div>
        </section>
      )}

      {paso === 1 && (
        <section className="flex flex-col gap-5">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">¿Qué ha pasado?</h1>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="persona" className="text-sm font-semibold">Persona</label>
            {personas.length > 0 ? (
              <select id="persona" value={personaId} onChange={(e) => elegirPersona(e.target.value)} className={`${input} appearance-none`}>
                <option value="">Elige de la plantilla</option>
                {personas.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            ) : (
              <input id="persona" value={nombreLibre} onChange={(e) => setNombreLibre(e.target.value)} placeholder="Nombre y apellidos" className={input} />
            )}
          </div>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-1 text-sm font-semibold">¿Alguna de estas situaciones?</legend>
            {(
              [
                ["representante", "Es representante de los trabajadores o delegado sindical"],
                ["convenio", "Nuestro convenio exige expediente"],
              ] as const
            ).map(([k, t]) => (
              <label key={k} className="flex min-h-11 items-center gap-3 rounded-2xl border border-line bg-white px-4 text-[15px]">
                <input type="checkbox" checked={obligatorio[k]} onChange={(e) => setObligatorio({ ...obligatorio, [k]: e.target.checked })} className="size-5 shrink-0 accent-navy" />
                {t}
              </label>
            ))}
            {(obligatorio.representante || obligatorio.convenio) && (
              <Aviso riesgo="medio">En este caso el expediente es <strong>obligatorio</strong>. Sigue todos los pasos y no acortes el plazo.</Aviso>
            )}
            {obligatorio.convenio && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="convenioDias" className="text-sm font-semibold">Días que fija el convenio (si lo sabes)</label>
                <input id="convenioDias" type="number" min={0} max={30} inputMode="numeric" value={convenioDias} onChange={(e) => setConvenioDias(e.target.value)} className={input} />
              </div>
            )}
          </fieldset>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="hechos" className="text-sm font-semibold">Hechos</label>
            <textarea id="hechos" rows={6} value={hechos} onChange={(e) => setHechos(e.target.value)} placeholder="Qué pasó, cuándo, dónde y quién lo vio. Sé concreto: fechas y horas." className="resize-none rounded-2xl border border-[#ddd5c6] bg-white p-3.5 text-[15px]" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fechaHechos" className="text-sm font-semibold">Fecha de los hechos</label>
              <input id="fechaHechos" type="date" max={hoy} value={fechaHechos} onChange={(e) => setFechaHechos(e.target.value)} className={input} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="conocimiento" className="text-sm font-semibold">La empresa lo supo el</label>
              <input id="conocimiento" type="date" max={hoy} value={conocimiento} onChange={(e) => setConocimiento(e.target.value)} className={input} />
            </div>
          </div>
          {prescripcion && prescripcion.riesgo !== "bajo" && <Aviso riesgo={prescripcion.riesgo}>{prescripcion.mensaje}</Aviso>}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="entrega" className="text-sm font-semibold">Fecha de entrega de la carta</label>
            <input id="entrega" type="date" min={hoy} value={entrega} onChange={(e) => setEntrega(e.target.value)} className={input} />
          </div>
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-1 text-sm font-semibold">Días para que presente su versión</legend>
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3, 5].map((d) => (
                <button key={d} type="button" aria-pressed={dias === d} onClick={() => setDias(d)} className={`min-h-11 rounded-full border px-4 text-sm ${dias === d ? "border-navy bg-navy text-white" : "border-[#ddd5c6] bg-white text-ink"}`}>
                  {d === 0 ? "Solo ese día" : `${d} ${d === 1 ? "día hábil" : "días hábiles"}`}
                </button>
              ))}
            </div>
            <p className="text-[13px] text-muted">Plazo hasta el {fechaLarga(limite)}.</p>
            <Aviso riesgo={plazo.riesgo}>{plazo.mensaje}</Aviso>
          </fieldset>
        </section>
      )}

      {paso === 2 && (
        <section className="flex flex-col gap-5">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">¿Podría ser un despido nulo?</h1>
          <p className="text-[15px] leading-relaxed text-muted">
            En estas situaciones la ley protege especialmente a la persona. Si el juez considera que el despido está relacionado con ellas, la empresa tendría que readmitirla y pagarle los salarios de todo ese tiempo.
          </p>
          <ul className="flex flex-col gap-3">
            {PREGUNTAS_NULIDAD.map((p) => (
              <li key={p.id} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-4">
                <span className="text-[15px] leading-snug">{p.texto}</span>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={p.texto}>
                  {(
                    [
                      ["no", "No"],
                      ["si", "Sí"],
                      ["nose", "No lo sé"],
                    ] as const
                  ).map(([v, t]) => (
                    <button key={v} type="button" role="radio" aria-checked={respuestas[p.id] === v} onClick={() => setRespuestas({ ...respuestas, [p.id]: v })} className={`min-h-11 rounded-xl border text-sm ${respuestas[p.id] === v ? "border-navy bg-navy text-white" : "border-[#ddd5c6] bg-white"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {nulidad.riesgo === "alto" && (
            <Aviso riesgo="alto">
              <strong>Riesgo de nulidad.</strong> Antes de seguir, habla con el abogado: en estos casos un error puede obligar a readmitir a la persona.
            </Aviso>
          )}
          {nulidad.riesgo === "medio" && <Aviso riesgo="medio">Hay preguntas sin respuesta. Compruébalas antes de entregar la carta.</Aviso>}
        </section>
      )}

      {paso === 3 && (
        <section className="flex flex-col gap-5">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">¿Cuánto podría costar?</h1>
          <p className="text-[15px] leading-relaxed text-muted">Si al final despides y la persona lo recurre, estos serían los escenarios.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="alta" className="text-sm font-semibold">Fecha de alta</label>
              <input id="alta" type="date" max={entrega} value={alta} onChange={(e) => setAlta(e.target.value)} className={input} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="salario" className="text-sm font-semibold">Salario bruto anual (€)</label>
              <input id="salario" type="number" min={0} inputMode="decimal" value={salario} onChange={(e) => setSalario(e.target.value)} placeholder="24000" className={input} />
            </div>
          </div>
          {coste ? (
            <ul className="flex flex-col gap-3">
              <li className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-white p-4">
                <span><strong className="block text-[15px]">Procedente</strong><span className="text-[13px] text-muted">El juez da la razón a la empresa</span></span>
                <span className="text-lg font-bold">0 €</span>
              </li>
              <li className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-white p-4">
                <span>
                  <strong className="block text-[15px]">Improcedente</strong>
                  <span className="text-[13px] text-muted">{coste.dias.toLocaleString("es-ES")} días de salario{coste.topeAplicado ? " (con el máximo legal)" : ""}</span>
                </span>
                <span className="text-lg font-bold">{eur(coste.importe)}</span>
              </li>
              <li className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-white p-4">
                <span><strong className="block text-[15px]">Nulo</strong><span className="text-[13px] text-muted">Readmisión y salarios hasta la sentencia</span></span>
                <span className="text-right text-lg font-bold">{eur(coste.salarioMes)}<span className="block text-[13px] font-normal text-muted">por mes de juicio</span></span>
              </li>
            </ul>
          ) : (
            <p className="rounded-2xl bg-white p-4 text-sm text-muted">Indica la fecha de alta y el salario para ver el cálculo.</p>
          )}
          <p className="text-xs leading-relaxed text-muted">Cálculo orientativo: 33 días de salario por año trabajado (45 días por los años anteriores a febrero de 2012), con un máximo legal. No incluye salarios pendientes ni vacaciones.</p>
        </section>
      )}

      {paso === 4 && (
        <section className="flex flex-col gap-5">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">Carta de inicio de expediente</h1>
          <Aviso riesgo={riesgoGlobal}>
            <strong>{tono[riesgoGlobal].etiqueta}.</strong>{" "}
            {riesgoGlobal === "alto" ? "Te recomendamos revisarlo con el abogado antes de entregar la carta." : riesgoGlobal === "medio" ? "Revisa los avisos antes de entregarla." : "Puedes entregarla. Guarda una copia firmada."}
          </Aviso>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="lugar" className="text-sm font-semibold">Localidad</label>
            <input id="lugar" value={lugar} onChange={(e) => setLugar(e.target.value)} placeholder="Valencia" className={input} />
          </div>
          <pre className="whitespace-pre-wrap rounded-2xl border border-line bg-white p-5 font-sans text-[14px] leading-relaxed">{carta}</pre>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(carta);
              setCopiado(true);
            }}
            className="min-h-12 rounded-2xl border border-[#ddd5c6] bg-white text-[15px] font-semibold text-navy"
          >
            {copiado ? "Copiada ✓" : "Copiar carta"}
          </button>
          <p className="text-xs leading-relaxed text-muted">
            Plantilla provisional, pendiente del modelo de CM Abogados. Fuentes: Estatuto de los Trabajadores, arts. 54, 55, 56, 60.2 y 68 a), y disposición transitoria 11.ª; convenio colectivo aplicable. Información jurídica orientativa, no asesoramiento personalizado.
          </p>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-white px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
        {paso > 0 && (
          <button type="button" onClick={() => setPaso(paso - 1)} className="min-h-12 rounded-2xl border border-[#ddd5c6] bg-white px-5 text-[15px] font-semibold text-navy">
            Atrás
          </button>
        )}
        {paso < PASOS.length - 1 ? (
          <button type="button" onClick={() => setPaso(paso + 1)} className="min-h-12 flex-1 rounded-2xl bg-navy text-[15px] font-semibold text-white">
            {paso === 0 ? "Empezar" : "Continuar"}
          </button>
        ) : (
          <Link href="/abogado" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-cream text-[15px] font-semibold text-navy">
            Consultar al abogado
          </Link>
        )}
      </div>
    </div>
  );
}
