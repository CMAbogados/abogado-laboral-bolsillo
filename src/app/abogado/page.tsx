import { AppShell } from "@/shared/ui/AppShell";
import { getNav } from "../session";

export default async function Abogado() {
  return (
    <AppShell nav={await getNav()} active="/abogado">
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <h1 className="text-[26px] font-bold tracking-tight lg:text-[32px]">Consultar al abogado</h1>
        <p className="leading-relaxed text-muted">
          Un abogado laboralista de CM Abogados revisará tu caso con el expediente ya preparado.
        </p>
        <label htmlFor="consulta" className="mt-2 text-sm font-semibold">¿En qué podemos ayudarte?</label>
        <textarea id="consulta" rows={6} className="resize-none rounded-2xl border border-[#ddd5c6] bg-white p-4 text-[15px]" placeholder="Describe brevemente la situación" />
        <button type="button" className="min-h-12 rounded-2xl bg-navy text-[15px] font-semibold text-white">
          Enviar consulta
        </button>
        <p className="text-xs text-muted">Próximamente: envío real de consultas.</p>
      </div>
    </AppShell>
  );
}
