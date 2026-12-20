import { LightDot, type Light } from "@/shared/ui/parts";

export type Obligation = { name: string; light: Light; status: string };

export function SemaforoPage({ obligations }: { obligations: Obligation[] }) {
  return (
    <section className="flex flex-col gap-5">
      <h1 className="text-[26px] font-bold tracking-tight lg:text-[32px]">Cumplimiento laboral</h1>
      <ul className="rounded-2xl border border-line bg-white px-4">
        {obligations.map((o) => (
          <li key={o.name} className="flex min-h-14 items-center gap-3 border-b border-[#f0ebe1] text-[15px] last:border-0">
            <LightDot light={o.light} />
            <span className="flex-1">{o.name}</span>
            <span className="text-sm text-muted">{o.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
