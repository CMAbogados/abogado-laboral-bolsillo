import Link from "next/link";
import { AppShell } from "@/shared/ui/AppShell";
import { Icon } from "@/shared/ui/icons";
import { demoEmployees } from "../demo-data";
import { getNav } from "../session";

export default async function Plantilla() {
  return (
    <AppShell nav={await getNav()} active="/plantilla">
      <h1 className="mb-5 text-[26px] font-bold tracking-tight lg:text-[32px]">Plantilla</h1>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {demoEmployees.map((e) => (
          <li key={e.id}>
            <Link href={`/plantilla/${e.id}`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 hover:shadow-md">
              <span className="flex size-12 items-center justify-center rounded-full bg-cream font-bold text-navy">{e.initials}</span>
              <span className="flex flex-1 flex-col">
                <span className="font-semibold">{e.name}</span>
                <span className="text-sm text-muted">{e.role}</span>
              </span>
              <Icon name="chevronRight" className="size-[18px] text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
