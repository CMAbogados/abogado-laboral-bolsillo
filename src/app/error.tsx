"use client";

/** Página amable si algo falla en el servidor. No muestra detalles técnicos al usuario. */
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-sand px-5">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <h1 className="text-xl font-bold tracking-tight">Algo no ha ido bien</h1>
        <p className="text-[15px] leading-relaxed text-muted">
          No hemos podido cargar esta página. Inténtalo de nuevo en unos segundos.
        </p>
        <button type="button" onClick={reset} className="min-h-12 rounded-2xl bg-navy px-6 text-[15px] font-semibold text-white">
          Reintentar
        </button>
      </div>
    </div>
  );
}
