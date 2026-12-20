import Link from "next/link";
import { Suspense } from "react";
import { CONTRACT_TYPES } from "@/core/data/ports";
import { AppShell } from "@/shared/ui/AppShell";
import { Icon } from "@/shared/ui/icons";
import { getNav } from "../../session";

export const metadata = { title: "Añadir persona · Abogado de bolsillo" };

const ERRORS: Record<string, string> = {
  nombre: "Escribe el nombre y apellidos.",
  fechas: "Revisa las fechas: el fin del periodo de prueba no puede ser anterior a la fecha de alta.",
  contrato: "Elige un tipo de contrato de la lista.",
  largo: "Algún dato es demasiado largo.",
  guardar: "No hemos podido guardar. Inténtalo de nuevo en unos minutos.",
};

export default async function NuevaPersona({ searchParams }: PageProps<"/plantilla/nueva">) {
  return (
    <AppShell nav={await getNav()} active="/plantilla">
      <Link href="/plantilla" aria-label="Volver a la plantilla" className="-ml-2.5 mb-2 flex size-11 items-center text-navy">
        <Icon name="chevronLeft" className="size-[22px]" />
      </Link>
      <div className="mx-auto flex max-w-xl flex-col gap-5 lg:mx-0">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight lg:text-[32px]">Añadir persona</h1>
          <p className="mt-1 text-[15px] text-muted">Solo el nombre es obligatorio. Puedes completar el resto después.</p>
        </div>
        <Suspense fallback={null}>
          <ErrorMessage searchParams={searchParams} />
        </Suspense>
        <form action="/plantilla/nueva/crear" method="post" className="flex flex-col gap-4">
          <Field id="fullName" label="Nombre y apellidos" required placeholder="Marta López García" autoComplete="off" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id="jobTitle" label="Puesto" placeholder="Administrativa" />
            <Field id="department" label="Departamento" placeholder="Oficina" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contractType" className="text-sm font-semibold">Tipo de contrato</label>
            <select id="contractType" name="contractType" defaultValue="" className={`${input} appearance-none`}>
              <option value="">Sin indicar</option>
              {CONTRACT_TYPES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <Field id="collectiveAgreement" label="Convenio colectivo" placeholder="Oficinas y despachos" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id="startDate" label="Fecha de alta" type="date" />
            <Field id="probationEnd" label="Fin del periodo de prueba" type="date" />
          </div>
          <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-[#ddd5c6] bg-white px-4 text-[15px]">
            <input type="checkbox" name="workerRepresentative" className="size-5 shrink-0 accent-navy" />
            Representante de los trabajadores o delegado sindical
          </label>
          <p className="text-[13px] leading-relaxed text-muted">
            Te avisaremos cuando falten 15 días o menos para que acabe el periodo de prueba.
          </p>
          <button type="submit" className="min-h-12 rounded-2xl bg-navy text-[15px] font-semibold text-white">
            Guardar
          </button>
        </form>
      </div>
    </AppShell>
  );
}

const input = "min-h-12 w-full rounded-2xl border border-[#ddd5c6] bg-white px-4 text-base";

function Field({ id, label, ...props }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <input id={id} name={id} maxLength={150} className={input} {...props} />
    </div>
  );
}

async function ErrorMessage({ searchParams }: { searchParams: PageProps<"/plantilla/nueva">["searchParams"] }) {
  const p = await searchParams;
  const code = Array.isArray(p.error) ? p.error[0] : p.error;
  const msg = ERRORS[code ?? ""];
  return msg ? <p role="alert" className="rounded-2xl bg-risk-soft px-4 py-3 text-sm text-risk">{msg}</p> : null;
}
