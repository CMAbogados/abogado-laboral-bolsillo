"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/shared/ui/icons";
import {
  DIAS_RECOMENDADOS,
  PREGUNTAS_NULIDAD,
  detectarIndicios,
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

export type PersonaExpediente = { id: string; name: string; startDate: string | null; representante: boolean };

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
export function Expediente({ persona, empresa, hoy }: { persona: PersonaExpediente; empresa: string; hoy: string }) {
  const [paso, setPaso] = useState(0);
  const [hechos, setHechos] = useState("");
  const [contexto, setContexto] = useState("");
  const [conocimiento, setConocimiento] = useState(hoy);
  const [fechaHechos, setFechaHechos] = useState("");
  const [entrega, setEntrega] = useState(hoy);
  const [dias, setDias] = useState(DIAS_RECOMENDADOS);
  const [respuestas, setRespuestas] = useState<Partial<Record<PreguntaNulidad, Respuesta>>>(
    persona.representante ? { representante: "si" } : {},
  );
  const [alta, setAlta] = useState(persona.startDate ?? "");
  const [salario, setSalario] = useState("");
  const [lugar, setLugar] = useState("");
  const [copiado, setCopiado] = useState(false);

  const nombre = persona.name;
  const plazo = riesgoPlazo(dias, null);
  const indicios = useMemo(() => detectarIndicios(`${hechos}\n${contexto}`), [hechos, contexto]);
  const indicio = (id: PreguntaNulidad) => indicios.find((i) => i.id === id);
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

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 pb-28 lg:pb-0">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Link href="/extincion" aria-label="Cerrar" className="-ml-2.5 flex size-11 items-center text-navy">
            <Icon name="close" className="size-[22px]" />
          </Link>
          <span className="text-[13px] text-muted">
            Paso {paso + 1} de {PASOS.length} · {nombre}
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
              <strong>Por qué es necesario.</strong> Antes de despedir hay que dar a la persona la oportunidad de defenderse. Si no se hace, aunque los hechos sean ciertos, el despido podría declararse improcedente o incluso nulo: la empresa tendría que pagar una indemnización o readmitirla.
            </p>
            <p>
              <strong>Cuántos días.</strong> Recomendamos dar {DIAS_RECOMENDADOS} días hábiles, salvo que el convenio diga otra cosa. Darle solo unas horas puede hacer que un juez entienda que no tuvo una oportunidad real de defenderse.
            </p>
            {persona.representante && (
              <p className="rounded-2xl bg-warn-soft p-4 text-[#5c3d00]">
                <strong>{nombre} es representante de los trabajadores.</strong> Además de a la persona, hay que dar audiencia al resto de representantes (comité o delegados) y, si está afiliada a un sindicato, a sus delegados sindicales.
              </p>
            )}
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
            <label htmlFor="hechos" className="text-sm font-semibold">Hechos</label>
            <textarea id="hechos" rows={6} value={hechos} onChange={(e) => setHechos(e.target.value)} placeholder="Qué pasó, cuándo, dónde y quién lo vio. Sé concreto: fechas y horas." className="resize-none rounded-2xl border border-[#ddd5c6] bg-white p-3.5 text-[15px]" />
            <p className="text-[13px] text-muted">Este texto irá en la carta.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contexto" className="text-sm font-semibold">Contexto (opcional)</label>
            <textarea id="contexto" rows={5} value={contexto} onChange={(e) => setContexto(e.target.value)} placeholder="Pega aquí correos, mensajes o notas relacionados. No irá en la carta: sirve para detectar riesgos." className="resize-none rounded-2xl border border-[#ddd5c6] bg-white p-3.5 text-[15px]" />
            <p className="text-[13px] text-muted">Se revisa en tu dispositivo; no se guarda ni se envía.</p>
          </div>
          {indicios.length > 0 && (
            <Aviso riesgo="medio">
              <strong>Posibles situaciones protegidas en el texto:</strong> {indicios.map((i) => `«${i.palabra}»`).join(", ")}. Las revisaremos en el siguiente paso.
            </Aviso>
          )}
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
                {p.id === "representante" && persona.representante ? (
                  <span className="self-start rounded-full bg-risk-soft px-2.5 py-1 text-xs font-semibold text-risk">Según su ficha, sí</span>
                ) : indicio(p.id) ? (
                  <span className="self-start rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold text-[#5c3d00]">Posible indicio en el texto: «{indicio(p.id)?.palabra}»</span>
                ) : null}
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
