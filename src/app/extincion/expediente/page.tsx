import { Suspense } from "react";
import { Expediente } from "@/modules/extincion/ui/Expediente";
import { AppShell } from "@/shared/ui/AppShell";
import { getCurrentCompany, getData, getNav, requireModule } from "../../session";

export const metadata = { title: "Expediente contradictorio · Abogado de bolsillo" };

async function Contenido({ searchParams }: { searchParams: PageProps<"/extincion/expediente">["searchParams"] }) {
  const [data, company, params] = await Promise.all([getData(), getCurrentCompany(), searchParams]);
  const personas = (await data.employees.list(company.id))
    .filter((e) => e.status !== "terminated")
    .map((e) => ({ id: e.id, name: e.fullName, startDate: e.startDate }));
  const empleado = typeof params.empleado === "string" ? params.empleado : undefined;
  const hoy = new Date().toISOString().slice(0, 10);
  return <Expediente personas={personas} empresa={company.name} hoy={hoy} personaInicial={empleado} />;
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
