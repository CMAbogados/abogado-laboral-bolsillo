import Link from "next/link";
import { Suspense } from "react";
import { Expediente } from "@/modules/extincion/ui/Expediente";
import { initials } from "@/shared/text";
import { AppShell } from "@/shared/ui/AppShell";
import { getCurrentCompany, getData, getNav, requireModule } from "../../session";

export const metadata = { title: "Expediente contradictorio · Abogado de bolsillo" };

async function Contenido({ searchParams }: { searchParams: PageProps<"/extincion/expediente">["searchParams"] }) {
  const [data, company, { empleado }] = await Promise.all([getData(), getCurrentCompany(), searchParams]);
  const emp = typeof empleado === "string" ? await data.employees.get(company.id, empleado) : null;
  if (emp && emp.status !== "terminated") {
    const hoy = new Date().toISOString().slice(0, 10);
    const persona = { id: emp.id, name: emp.fullName, startDate: emp.startDate, representante: emp.workerRepresentative };
    return <Expediente persona={persona} empresa={company.name} hoy={hoy} />;
  }
  // Sin persona elegida: primero se elige de la plantilla.
  const personas = (await data.employees.list(company.id)).filter((e) => e.status !== "terminated");
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <h1 className="text-[26px] font-bold leading-tight tracking-tight">¿A quién afecta?</h1>
      {personas.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-sm text-muted">
          Primero añade a la persona en la <Link href="/plantilla/nueva" className="font-semibold text-navy underline">plantilla</Link>.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {personas.map((p) => (
            <li key={p.id}>
              <Link href={`/extincion/expediente?empleado=${p.id}`} className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-white px-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-sm font-semibold text-navy">{initials(p.fullName)}</span>
                <span className="flex flex-col">
                  <span className="text-[15px] font-semibold">{p.fullName}</span>
                  {p.jobTitle && <span className="text-[13px] text-muted">{p.jobTitle}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function Page({ searchParams }: PageProps<"/extincion/expediente">) {
  await requireModule("extincion");
  return (
    <AppShell nav={await getNav()} active="/extincion">
      <Suspense fallback={null}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}
