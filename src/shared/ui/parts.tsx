import Link from "next/link";
import { Icon } from "./icons";

export type Light = "green" | "amber" | "red";

const dot: Record<Light, string> = {
  green: "bg-[#6fcf97]",
  amber: "bg-[#f2c94c]",
  red: "bg-[#ff7a6e]",
};
const dotOnLight: Record<Light, string> = {
  green: "bg-[#3d9a6a]",
  amber: "bg-[#e0a526]",
  red: "bg-[#d64545]",
};

/** Punto del semáforo. `onDark` para fondos azul marino. */
export function LightDot({ light, onDark = false }: { light: Light; onDark?: boolean }) {
  return <span className={`size-2.5 shrink-0 rounded-full ${(onDark ? dot : dotOnLight)[light]}`} />;
}

/** Tarjeta de acción con icono, título, detalle y flecha. */
export function ActionCard({
  href,
  icon,
  title,
  detail,
  tone = "navy",
}: {
  href: string;
  icon: string;
  title: string;
  detail: string;
  tone?: "warn" | "navy";
}) {
  const toneClass = tone === "warn" ? "bg-warn-soft text-warn" : "bg-[#e8eef4] text-navy";
  return (
    <Link
      href={href}
      className="flex items-center gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(32,52,71,0.06)] transition hover:shadow-md"
    >
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${toneClass}`}>
        <Icon name={icon} />
      </span>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold text-ink">{title}</span>
        <span className="text-[13px] text-muted">{detail}</span>
      </span>
      <Icon name="chevronRight" className="size-[18px] text-muted" />
    </Link>
  );
}

/** Acceso rápido cuadrado. */
export function QuickLink({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-24 flex-col justify-between rounded-2xl border border-line bg-white p-4 text-sm font-semibold text-ink transition hover:shadow-md lg:p-5"
    >
      <Icon name={icon} className="size-[22px] text-navy" />
      {label}
    </Link>
  );
}
