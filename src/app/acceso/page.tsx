import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { isAuthConfigured } from "@/core/data/auth";

export const metadata = { title: "Acceso · Abogado de bolsillo" };

const ERRORS: Record<string, string> = {
  email: "Revisa el email: no parece correcto.",
  envio: "No hemos podido enviar el enlace. Inténtalo de nuevo en unos minutos.",
  enlace: "El enlace no es válido o ha caducado. Pide uno nuevo.",
};

export default function Acceso({ searchParams }: PageProps<"/acceso">) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-[26px] font-bold tracking-tight text-navy">Abogado de bolsillo</p>
          <p className="mt-1 text-sm text-muted">Tu asesoría laboral, siempre a mano</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(32,52,71,0.06)] sm:p-8">
          <Suspense fallback={<div className="h-56" />}>
            <Formulario searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="mx-auto mt-8 flex w-fit flex-col items-center gap-1.5 rounded-xl bg-white px-4 py-3">
          <span className="text-xs text-muted">Respaldado por</span>
          <Image src="/logo-cm.png" alt="CM Abogados" width={814} height={146} className="h-4 w-auto" />
        </div>
      </div>
    </div>
  );
}

async function Formulario({ searchParams }: { searchParams: PageProps<"/acceso">["searchParams"] }) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const next = one(params.next) ?? "";
  const error = ERRORS[one(params.error) ?? ""];

  if (!isAuthConfigured()) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-bold tracking-tight">Modo demostración</h1>
        <p className="text-[15px] leading-relaxed text-muted">
          El acceso con email se activará al conectar la base de datos. Mientras tanto puedes ver la demo.
        </p>
        <Link href="/" className="flex min-h-12 items-center justify-center rounded-2xl bg-navy text-[15px] font-semibold text-white">
          Entrar en la demo
        </Link>
      </div>
    );
  }

  if (one(params.enviado)) {
    return (
      <div className="flex flex-col gap-4" role="status">
        <h1 className="text-xl font-bold tracking-tight">Revisa tu correo</h1>
        <p className="text-[15px] leading-relaxed text-muted">
          Te hemos enviado un enlace para entrar. Ábrelo en este mismo dispositivo y navegador.
        </p>
        <Link href={next ? `/acceso?next=${encodeURIComponent(next)}` : "/acceso"} className="text-sm font-semibold text-navy underline underline-offset-4">
          Usar otro email
        </Link>
      </div>
    );
  }

  return (
    <form action="/auth/enlace" method="post" className="flex flex-col gap-4">
      <h1 className="text-xl font-bold tracking-tight">Entrar</h1>
      <p className="text-[15px] leading-relaxed text-muted">
        Escribe tu email y te enviaremos un enlace de acceso. Sin contraseñas.
      </p>
      <input type="hidden" name="next" value={next} />
      <label htmlFor="email" className="sr-only">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder="tu@empresa.es"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "acceso-error" : undefined}
        className="min-h-12 rounded-2xl border border-[#ddd5c6] bg-white px-4 text-base"
      />
      {error && (
        <p id="acceso-error" role="alert" className="text-sm text-risk">{error}</p>
      )}
      <button type="submit" className="min-h-12 rounded-2xl bg-navy text-[15px] font-semibold text-white">
        Recibir enlace de acceso
      </button>
    </form>
  );
}
