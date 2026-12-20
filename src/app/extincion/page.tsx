import { Suspense } from "react";
import { Asistente } from "@/modules/extincion/ui/Asistente";
import { AppShell } from "@/shared/ui/AppShell";
import { getNav, requireModule } from "../session";

async function AsistenteConEmpleado({ searchParams }: { searchParams: PageProps<"/extincion">["searchParams"] }) {
  const { empleado } = await searchParams;
  return <Asistente employeeName={typeof empleado === "string" ? empleado : undefined} />;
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
