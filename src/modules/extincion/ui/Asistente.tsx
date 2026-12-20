"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/shared/ui/icons";

const OPTIONS = [
  { id: "prueba", title: "No superación del periodo de prueba", sub: "Valoramos el riesgo antes de comunicarlo" },
  { id: "sancion", title: "Sanción disciplinaria", sub: "Faltas leves, graves o muy graves según convenio" },
  { id: "despido", title: "Despido disciplinario", sub: "Empieza con el expediente: escuchar su versión" },
  { id: "objetivo", title: "Despido objetivo", sub: "Causas económicas, técnicas u organizativas" },
];

const FACTS = ["Bajo rendimiento", "Retrasos", "Ausencias", "Actitud con compañeros", "Otro motivo"];

/** Asistente guiado: una pregunta por pantalla. La valoración es de ejemplo hasta conectar la IA. */
export function Asistente({ employeeId, employeeName }: { employeeId?: string; employeeName?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState("prueba");
  const [marked, setMarked] = useState<string[]>([]);

  const toggle = (f: string) => setMarked((m) => (m.includes(f) ? m.filter((x) => x !== f) : [...m, f]));

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 pb-24 lg:pb-0">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Cerrar" className="-ml-2.5 flex size-11 items-center text-navy">
            <Icon name="close" className="size-[22px]" />
          </Link>
          <span className="text-[13px] text-muted">
            Paso {step} de 3{employeeName ? ` · ${employeeName}` : ""}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className={`h-1 rounded ${n <= step ? "bg-navy" : "bg-[#e3dccd]"}`} />
          ))}
        </div>
      </div>

      {step === 1 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-4 text-[26px] font-bold leading-tight tracking-tight">¿Qué quieres hacer?</legend>
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={picked === o.id}
              onClick={() => setPicked(o.id)}
              className={`flex min-h-16 flex-col gap-1 rounded-2xl bg-white p-4 text-left ${
                picked === o.id ? "border-2 border-navy" : "border border-line"
              }`}
            >
              <span className="text-base font-semibold">{o.title}</span>
              <span className="text-[13px] text-muted">{o.sub}</span>
            </button>
          ))}
        </fieldset>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight">¿Qué ha pasado?</h1>
          <p className="text-sm leading-relaxed text-muted">Marca lo que aplique. Ya conocemos su contrato, convenio y horario.</p>
          <div className="flex flex-wrap gap-2">
            {FACTS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={marked.includes(f)}
                onClick={() => toggle(f)}
                className={`min-h-11 rounded-full border px-3.5 text-sm ${
                  marked.includes(f) ? "border-navy bg-navy text-white" : "border-[#ddd5c6] bg-white text-ink"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <label htmlFor="hechos" className="mt-2 text-sm font-semibold">Cuéntalo con tus palabras</label>
          <textarea id="hechos" rows={5} placeholder="Fechas, quién lo vio, si hay pruebas…" className="resize-none rounded-2xl border border-[#ddd5c6] bg-white p-3.5 text-[15px]" />
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-[20px] bg-warn-soft p-5">
            <span className="flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-wide text-[#5c3d00]">
              <span className="size-3.5 rounded-full bg-[#e0a526]" />
              Riesgo medio
            </span>
            <h1 className="text-[22px] font-bold leading-snug">Se puede comunicar la no superación, con cautelas</h1>
          </div>
          <h2 className="mt-2 text-base font-semibold">Por qué</h2>
          <ul className="flex flex-col gap-3 text-sm leading-relaxed">
            <li className="flex gap-2.5"><Icon name="tick" className="mt-0.5 size-[18px] shrink-0 text-ok" />El periodo de prueba consta por escrito en el contrato.</li>
            <li className="flex gap-2.5"><Icon name="alert" className="mt-0.5 size-[18px] shrink-0 text-warn" />Comprueba que no coincide con embarazo, baja o una reclamación reciente: podría considerarse discriminatoria.</li>
            <li className="flex gap-2.5"><Icon name="alert" className="mt-0.5 size-[18px] shrink-0 text-warn" />Comunícalo antes de que termine el plazo.</li>
          </ul>
          <p className="text-xs leading-relaxed text-muted">
            Fuente: art. 14 del Estatuto de los Trabajadores y convenio aplicable. Información jurídica orientativa, no asesoramiento personalizado. Valoración de ejemplo.
          </p>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-white px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] lg:static lg:border-0 lg:bg-transparent lg:p-0">
        {step === 3 ? (
          <>
            <Link href="/abogado" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-cream text-[15px] font-semibold text-navy">Consultar al abogado</Link>
            <button type="button" className="min-h-12 flex-1 rounded-2xl bg-navy text-[15px] font-semibold text-white">Generar carta</button>
          </>
        ) : (
          <>
            {step === 2 && (
              <button type="button" onClick={() => setStep(1)} className="min-h-12 rounded-2xl border border-[#ddd5c6] bg-white px-5 text-[15px] font-semibold text-navy">Atrás</button>
            )}
            <button
              type="button"
              onClick={() =>
                step === 1 && picked === "despido"
                  ? router.push(`/extincion/expediente${employeeId ? `?empleado=${employeeId}` : ""}`)
                  : setStep(step + 1)
              }
              className="min-h-12 flex-1 rounded-2xl bg-navy text-[15px] font-semibold text-white">
              {step === 2 ? "Ver valoración" : "Continuar"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
