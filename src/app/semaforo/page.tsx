import { SemaforoPage } from "@/modules/semaforo/ui/SemaforoPage";
import { AppShell } from "@/shared/ui/AppShell";
import { demoObligations } from "../demo-data";
import { getNav, requireModule } from "../session";

export default async function Page() {
  await requireModule("semaforo");
  return (
    <AppShell nav={await getNav()} active="/semaforo">
      <SemaforoPage obligations={demoObligations} />
    </AppShell>
  );
}
