import { Suspense } from "react";
import { Asistente } from "@/modules/extincion/ui/Asistente";
import { AppShell } from "@/shared/ui/AppShell";
import { getCurrentCompany, getData, getNav, requireModule } from "../session";

async function AsistenteConEmpleado({ searchParams }: { searchParams: PageProps<"/extincion">["searchParams"] }) {
  const { empleado } = await searchParams;
  if (typeof empleado !== "string") return <Asistente />;
  const [data, company] = await Promise.all([getData(), getCurrentCompany()]);
  const emp = await data.employees.get(company.id, empleado);
  return emp ? <Asistente employeeId={emp.id} employeeName={emp.fullName} /> : <Asistente />;
}

export default async function Page({ searchParams }: PageProps<"/extincion">) {
  await requireModule("extincion");
  return (
    <AppShell nav={await getNav()} active="/extincion">
      <Suspense fallback={<Asistente />}>
        <AsistenteConEmpleado searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}
