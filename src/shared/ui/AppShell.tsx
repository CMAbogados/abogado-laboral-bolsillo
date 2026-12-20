import Link from "next/link";
import type { ReactNode } from "react";

type MenuItem = { path: string; label: string };

/**
 * Estructura común, pensada primero para móvil: cabecera fija y
 * contenido a una columna que se ensancha en tablet y escritorio.
 */
export function AppShell({ menu, children }: { menu: MenuItem[]; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 bg-blue-900 px-4 py-3 text-white shadow">
        <Link href="/" className="text-lg font-semibold">
          Abogado de bolsillo
        </Link>
      </header>
      <nav aria-label="Módulos" className="overflow-x-auto border-b bg-white">
        <ul className="flex gap-2 px-4 py-2">
          {menu.map((item) => (
            <li key={item.path}>
              <Link
                href={item.path}
                className="block min-h-11 whitespace-nowrap rounded-lg px-4 py-3 text-base hover:bg-slate-100"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
