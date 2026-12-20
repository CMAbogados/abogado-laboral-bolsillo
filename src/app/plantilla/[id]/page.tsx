import Link from "next/link";
import { notFound } from "next/navigation";
import { probationDaysLeft, STATUS_LABELS } from "@/core/data/ports";
import { initials } from "@/shared/text";
import { AppShell } from "@/shared/ui/AppShell";
import { Icon } from "@/shared/ui/icons";
import { demoEmployees } from "../../demo-data";
import { getCurrentCompany, getData, getNav, isModuleEnabled } from "../../session";

const fecha = (iso: string | null) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }) : "Sin indicar";

export default async function Ficha({ params }: PageProps<"/plantilla/[id]">) {
  const { id } = await params;
  const [data, company] = await Promise.all([getData(), getCurrentCompany()]);
  const emp = await data.employees.get(company.id, id);
  if (!emp) notFound();
  const [nav, extincion] = await Promise.all([getNav(), isModuleEnabled("extincion")]);
  // Historial y documentos de ejemplo solo en modo demostración, hasta que existan de verdad.
  const extra = data.demo ? demoEmployees.find((x) => x.id === emp.id) : undefined;
  const e = {
    name: emp.fullName,
    initials: initials(emp.fullName),
    role: [emp.jobTitle, emp.department].filter(Boolean).join(" · "),
    status: STATUS_LABELS[emp.status],
    history: extra?.history ?? [],
    documents: extra?.documents ?? [],
  };
  const days = probationDaysLeft(emp, new Date());
  const alert =
    days === null ? null : days === 0 ? "El periodo de prueba termina hoy." : `El periodo de prueba termina en ${days} ${days === 1 ? "día" : "días"}.`;
  const rows: [string, string][] = [
    ["Contrato", emp.contractType ?? "Sin indicar"],
    ["Convenio", emp.collectiveAgreement ?? "Sin indicar"],
    ["Representante de los trabajadores", emp.workerRepresentative ? "Sí" : "No"],
    ["Fecha de alta", fecha(emp.startDate)],
    ...(emp.probationEnd ? [["Fin del periodo de prueba", fecha(emp.probationEnd)] as [string, string]] : []),
    ...(extra ? [["Horario", extra.schedule] as [string, string]] : []),
  ];
  const statusTone = emp.status === "active" ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn";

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
              {e.role && <p className="text-sm text-muted">{e.role}</p>}
              <span className={`self-start rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone}`}>{e.status}</span>
            </div>
          </div>

          {alert && extincion && (
            <div className="flex flex-col gap-3 rounded-2xl bg-warn-soft p-4">
              <p className="flex gap-2.5 text-sm leading-relaxed text-[#5c3d00]">
                <Icon name="clock" className="mt-0.5 size-5 shrink-0 text-warn" />
                <span>
                  <strong>{alert}</strong> Si no va a continuar, hay que comunicarlo antes.
                </span>
              </p>
              <Link href={`/extincion?empleado=${emp.id}`} className="flex min-h-11 items-center self-start rounded-xl bg-navy px-4 text-sm font-semibold text-white">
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
            {e.history.length === 0 && <p className="text-sm text-muted">Sin anotaciones todavía.</p>}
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
            {e.documents.length === 0 && <p className="text-sm text-muted">Sin documentos todavía.</p>}
            <ul className="flex flex-wrap gap-2">
              {e.documents.map((d) => (
                <li key={d} className="rounded-full border border-line bg-white px-3 py-2 text-[13px]">{d}</li>
              ))}
            </ul>
          </section>
          <div className="flex gap-3">
            {extincion && (
              <Link href={`/extincion?empleado=${emp.id}`} className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-navy text-[15px] font-semibold text-white">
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
