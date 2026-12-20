import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/shared/ui/AppShell";
import { ActionCard, LightDot, QuickLink } from "@/shared/ui/parts";
import { demoCases, demoCompany, demoObligations, demoToday } from "./demo-data";
import { getCurrentCompany, getData, getNav, isModuleEnabled } from "./session";

export default async function Home() {
  const [data, company, nav, semaforo, extincion] = await Promise.all([
    getData(),
    getCurrentCompany(),
    getNav(),
    isModuleEnabled("semaforo"),
    isModuleEnabled("extincion"),
  ]);
  const ok = demoObligations.filter((o) => o.light === "green").length;
  const count = (l: string) => demoObligations.filter((o) => o.light === l).length;

  return (
    <AppShell nav={nav} active="/">
      <div className="flex flex-col gap-6 lg:gap-8">
        <header className="flex items-center justify-between gap-4 lg:items-end">
          <div>
            <p className="text-sm text-muted">
              {company.name}
              {data.demo && <span className="hidden lg:inline"> · {demoCompany.people} personas</span>}
            </p>
            <h1 className="mt-1 text-[26px] font-bold tracking-tight lg:text-[32px]">
              {data.demo ? `Buenos días, ${demoCompany.userName}` : "Hola"}
            </h1>
          </div>
          <span className="flex size-11 items-center justify-center rounded-full bg-navy text-[15px] font-semibold text-white lg:hidden">
            {data.demo ? demoCompany.initials : initials(company.name)}
          </span>
          <div className="hidden gap-3 lg:flex">
            <Link href="/abogado" className="flex min-h-11 items-center rounded-xl bg-cream px-4 text-sm font-semibold text-navy">
              Consultar al abogado
            </Link>
            {extincion && (
              <Link href="/extincion" className="flex min-h-11 items-center rounded-xl bg-navy px-4 text-sm font-semibold text-white">
                Nuevo caso
              </Link>
            )}
          </div>
        </header>

        {!data.demo && (
          <p className="rounded-2xl bg-cream/60 px-4 py-3 text-sm text-navy">
            Estás viendo datos de ejemplo. Pronto podrás añadir tu plantilla y tus casos.
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
          {semaforo && (
            <section className="flex flex-col gap-3">
              <h2 className="text-[17px] font-semibold">Cumplimiento</h2>
              <Link href="/semaforo" className="flex flex-col gap-4 rounded-[20px] bg-navy p-5 text-white">
                <p className="text-[15px] font-medium text-cream">
                  {ok} de {demoObligations.length} obligaciones al día
                </p>
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2 rounded bg-[#6fcf97]" style={{ flex: count("green") }} />
                  <span className="h-2 rounded bg-[#f2c94c]" style={{ flex: count("amber") }} />
                  <span className="h-2 rounded bg-[#ff7a6e]" style={{ flex: count("red") }} />
                </div>
                <ul className="flex flex-col gap-2.5 text-sm">
                  {demoObligations
                    .filter((o) => o.light !== "green")
                    .map((o) => (
                      <li key={o.name} className="flex items-center gap-2.5">
                        <LightDot light={o.light} onDark />
                        <span className="flex-1">{o.name}</span>
                        <span className="text-cream">{o.status}</span>
                      </li>
                    ))}
                </ul>
              </Link>
            </section>
          )}

          <section className="flex flex-col gap-3">
            <h2 className="text-[17px] font-semibold">Para hoy</h2>
            {demoToday.map((t) => (
              <ActionCard key={t.title} {...t} />
            ))}
          </section>

          {extincion && (
            <section className="hidden flex-col gap-3 lg:flex">
              <h2 className="text-[17px] font-semibold">Casos abiertos</h2>
              <ul className="rounded-[20px] border border-line bg-white px-5">
                {demoCases.map((c) => (
                  <li key={c.title} className="flex min-h-14 items-center gap-3 border-b border-[#f0ebe1] last:border-0">
                    <LightDot light={c.light} />
                    <span className="flex-1 text-sm">{c.title}</span>
                    <span className="text-xs text-muted">{c.status}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold">¿Qué necesitas?</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {extincion && <QuickLink href="/extincion" icon="doc" label="Sanción o despido" />}
            {extincion && <QuickLink href="/extincion" icon="clock" label="Periodo de prueba" />}
            <QuickLink href="/abogado" icon="question" label="Hacer una consulta" />
            <QuickLink href="/plantilla" icon="people" label="Ver plantilla" />
          </div>
        </section>

        <div className="flex flex-col items-center gap-4 lg:hidden">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-muted">Respaldado por</span>
            <Image src="/logo-cm.png" alt="CM Abogados" width={814} height={146} className="h-4 w-auto" />
          </div>
          <form action="/auth/salir" method="post">
            <button type="submit" className="min-h-11 px-4 text-sm text-muted underline underline-offset-4">
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

/** Iniciales de la empresa para el avatar (p. ej. "Talleres Ruiz" → "TR"). */
function initials(name: string) {
  const words = name.replace(/[,.]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(s\.?l|s\.?a|slu)$/i.test(w));
  return (words.slice(0, 2).map((w) => w[0]).join("") || name.slice(0, 2)).toUpperCase();
}
