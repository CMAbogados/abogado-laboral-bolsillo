import Link from "next/link";
import { STATUS_LABELS } from "@/core/data/ports";
import { initials } from "@/shared/text";
import { AppShell } from "@/shared/ui/AppShell";
import { Icon } from "@/shared/ui/icons";
import { getCurrentCompany, getData, getNav } from "../session";

export default async function Plantilla() {
  const [data, company, nav] = await Promise.all([getData(), getCurrentCompany(), getNav()]);
  const people = await data.employees.list(company.id);

  return (
    <AppShell nav={nav} active="/plantilla">
      <header className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight lg:text-[32px]">Plantilla</h1>
          {people.length > 0 && (
            <p className="mt-1 text-sm text-muted">
              {people.length} {people.length === 1 ? "persona" : "personas"}
            </p>
          )}
        </div>
        {people.length > 0 && (
          <Link href="/plantilla/nueva" className="flex min-h-11 items-center gap-1.5 rounded-xl bg-navy px-4 text-sm font-semibold text-white">
            <span aria-hidden className="text-lg leading-none">+</span> Añadir
          </Link>
        )}
      </header>

      {people.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-cream text-navy">
            <Icon name="people" className="size-7" />
          </span>
          <div className="flex max-w-sm flex-col gap-1.5">
            <h2 className="text-lg font-semibold">Aún no has añadido a nadie</h2>
            <p className="text-[15px] leading-relaxed text-muted">
              Añade a las personas de tu empresa para tener su expediente a mano y recibir avisos, como el fin del periodo de prueba.
            </p>
          </div>
          <Link href="/plantilla/nueva" className="flex min-h-12 items-center rounded-2xl bg-navy px-6 text-[15px] font-semibold text-white">
            Añadir la primera persona
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {people.map((e) => (
            <li key={e.id}>
              <Link href={`/plantilla/${e.id}`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 hover:shadow-md">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cream font-bold text-navy">{initials(e.fullName)}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{e.fullName}</span>
                  <span className="truncate text-sm text-muted">
                    {[e.jobTitle, e.department].filter(Boolean).join(" · ") || STATUS_LABELS[e.status]}
                  </span>
                </span>
                <Icon name="chevronRight" className="size-[18px] shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
