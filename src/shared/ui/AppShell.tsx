import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";

export type NavItem = { path: string; label: string; shortLabel?: string; icon?: string };

/**
 * Estructura común. Móvil: contenido a una columna y barra inferior.
 * Ordenador (lg): menú lateral azul marino y contenido ancho.
 */
export function AppShell({
  nav,
  active,
  children,
}: {
  nav: NavItem[];
  active: string;
  children: ReactNode;
}) {
  const isActive = (path: string) => (path === "/" ? active === "/" : active.startsWith(path));
  return (
    <div className="min-h-dvh lg:flex">
      <nav
        aria-label="Navegación principal"
        className="hidden w-60 shrink-0 flex-col gap-1 bg-navy px-4 py-7 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh"
      >
        <Link href="/" className="mx-3 mb-7 text-lg font-bold tracking-tight">
          Abogado de bolsillo
        </Link>
        {nav.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            aria-current={isActive(item.path) ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm ${
              isActive(item.path)
                ? "bg-cream/15 font-semibold text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon name={item.icon ?? "doc"} />
            {item.label}
          </Link>
        ))}
        <div className="flex-1" />
        <form action="/auth/salir" method="post">
          <button type="submit" className="mb-3 flex min-h-11 w-full items-center rounded-xl px-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
            Cerrar sesión
          </button>
        </form>
        <div className="flex flex-col items-start gap-1.5 rounded-xl bg-white p-3">
          <span className="text-xs text-muted">Respaldado por</span>
          <Image src="/logo-cm.png" alt="CM Abogados" width={814} height={146} className="h-4 w-auto" />
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl px-5 pt-6 pb-32 sm:px-8 lg:px-12 lg:py-10">{children}</main>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-20 grid border-t border-line bg-white px-2 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
        style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}
      >
        {nav.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            aria-current={isActive(item.path) ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] ${
              isActive(item.path) ? "font-semibold text-navy" : "text-muted"
            }`}
          >
            <Icon name={item.icon ?? "doc"} className="size-[22px]" />
            {item.shortLabel ?? item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
