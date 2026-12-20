import { SemaforoPage } from "@/modules/semaforo/ui/SemaforoPage";
import { AppShell } from "@/shared/ui/AppShell";
import { getMenu, requireModule } from "../session";

export default async function Page() {
  await requireModule("semaforo");
  return (
    <AppShell menu={await getMenu()}>
      <SemaforoPage />
    </AppShell>
  );
}
