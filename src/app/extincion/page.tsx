import { ExtincionPage } from "@/modules/extincion/ui/ExtincionPage";
import { AppShell } from "@/shared/ui/AppShell";
import { getMenu, requireModule } from "../session";

export default async function Page() {
  await requireModule("extincion");
  return (
    <AppShell menu={await getMenu()}>
      <ExtincionPage />
    </AppShell>
  );
}
