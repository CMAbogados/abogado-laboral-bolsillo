import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/shared/ui/AppShell";
import { Icon } from "@/shared/ui/icons";
import { demoEmployees } from "../../demo-data";
import { getNav, isModuleEnabled } from "../../session";

export function generateStaticParams() {
  return demoEmployees.map((e) => ({ id: e.id }));
}

export default async function Ficha({ params }: PageProps<"/plantilla/[id]">) {
  const { id } = await params;
  const e = demoEmployees.find((x) => x.id === id);
  if (!e) notFound();
  const [nav, extincion] = await Promise.all([getNav(), isModuleEnabled("extincion")]);
  const rows: [string, string][] = [
    ["Contrato", e.contract],
    ["Convenio", e.agreement],
    ["Horario", e.schedule],
  ];

  return (
    <AppShell nav={nav} active="/plantilla">
      <Link href="/plantilla" aria-label="Volver a la plantilla" className="-ml-2.5 mb-2 flex size-11 items-center text-navy">
        <Icon name="chevronLeft" className="size-[22px]" />
      </Link>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-10">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-full bg-cream text-[22px] font-bold text-navy">{e.initials}</span>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold tracking-tight">{e.name}</h1>
              <p className="text-sm text-muted">{e.role}</p>
              <span className="self-start rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">{e.status}</span>
            </div>
          </div>

          {e.alert && extincion && (
            <div className="flex flex-col gap-3 rounded-2xl bg-warn-soft p-4">
              <p className="flex gap-2.5 text-sm leading-relaxed text-[#5c3d00]">
                <Icon name="clock" className="mt-0.5 size-5 shrink-0 text-warn" />
                <span>
                  <strong>{e.alert}</strong> Si no va a continuar, hay que comunicarlo antes.
                </span>
              </p>
              <Link href={`/extincion?empleado=${encodeURIComponent(e.name)}`} className="flex min-h-11 items-center self-start rounded-xl bg-navy px-4 text-sm font-semibold text-white">
                Valorar no superación
              </Link>
            </div>
          )}

          <dl className="rounded-2xl border border-line bg-white px-4">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-[#f0ebe1] py-3.5 text-sm last:border-0">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col gap-6">
          <section>
            <h2 className="mb-3 text-[17px] font-semibold">Historial</h2>
            <ol className="pl-1.5">
              {e.history.map((h, i) => (
                <li key={h.title} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <span className={`mt-1.5 size-2.5 rounded-full ${i === 0 ? "bg-navy" : "bg-[#adb6bf]"}`} />
                    {i < e.history.length - 1 && <span className="w-0.5 flex-1 bg-[#e3dccd]" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-semibold">{h.title}</p>
                    <p className="mt-0.5 text-[13px] text-muted">{h.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="mb-3 text-[17px] font-semibold">Documentos</h2>
            <ul className="flex flex-wrap gap-2">
              {e.documents.map((d) => (
                <li key={d} className="rounded-full border border-line bg-white px-3 py-2 text-[13px]">{d}</li>
              ))}
            </ul>
          </section>
          <div className="flex gap-3">
            {extincion && (
              <Link href={`/extincion?empleado=${encodeURIComponent(e.name)}`} className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-navy text-[15px] font-semibold text-white">
                Nuevo caso
              </Link>
            )}
            <Link href="/abogado" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-cream text-[15px] font-semibold text-navy">
              Consultar al abogado
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
