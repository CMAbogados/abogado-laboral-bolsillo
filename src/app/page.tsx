import Link from "next/link";
import { AppShell } from "@/shared/ui/AppShell";
import { getEnabledModules, getMenu } from "./session";

export default async function Home() {
  const [menu, modules] = await Promise.all([getMenu(), getEnabledModules()]);
  return (
    <AppShell menu={menu}>
      <h1 className="mb-4 text-2xl font-semibold sm:text-3xl">Panel de la empresa</h1>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <li key={m.id}>
            <Link
              href={m.routes[0]?.path ?? "/"}
              className="block h-full rounded-xl border bg-white p-5 shadow-sm hover:shadow-md"
            >
              <h2 className="text-lg font-semibold">{m.name}</h2>
              <p className="mt-2 text-base text-slate-600">{m.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
