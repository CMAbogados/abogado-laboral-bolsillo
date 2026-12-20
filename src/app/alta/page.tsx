import Image from "next/image";
import { Suspense } from "react";

export const metadata = { title: "Alta de empresa · Abogado de bolsillo" };

const ERRORS: Record<string, string> = {
  nombre: "Escribe el nombre de la empresa.",
  cif: "El CIF no parece correcto. Debe tener 9 caracteres, por ejemplo B12345678.",
  crear: "No hemos podido crear la empresa. Inténtalo de nuevo en unos minutos.",
};

export default function Alta({ searchParams }: PageProps<"/alta">) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="text-[26px] font-bold tracking-tight text-navy">Bienvenido</p>
          <p className="mt-1 text-sm text-muted">Solo falta un paso para empezar</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(32,52,71,0.06)] sm:p-8">
          <Suspense fallback={<div className="h-72" />}>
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

async function Formulario({ searchParams }: { searchParams: PageProps<"/alta">["searchParams"] }) {
  const params = await searchParams;
  const code = Array.isArray(params.error) ? params.error[0] : params.error;
  const error = ERRORS[code ?? ""];
  const field = "min-h-12 rounded-2xl border border-[#ddd5c6] bg-white px-4 text-base";

  return (
    <form action="/alta/crear" method="post" className="flex flex-col gap-4">
      <h1 className="text-xl font-bold tracking-tight">Datos de tu empresa</h1>
      <p className="text-[15px] leading-relaxed text-muted">
        Con esto preparamos tu espacio. Podrás cambiarlo más adelante.
      </p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-semibold">Nombre de la empresa</label>
        <input id="name" name="name" required maxLength={200} autoComplete="organization" placeholder="Talleres Ruiz, S.L." aria-invalid={code === "nombre" || undefined} className={field} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="taxId" className="text-sm font-semibold">
          CIF <span className="font-normal text-muted">(opcional)</span>
        </label>
        <input id="taxId" name="taxId" maxLength={9} autoCapitalize="characters" placeholder="B12345678" aria-invalid={code === "cif" || undefined} className={`${field} uppercase placeholder:normal-case`} />
      </div>
      {error && <p role="alert" className="text-sm text-risk">{error}</p>}
      <button type="submit" className="min-h-12 rounded-2xl bg-navy text-[15px] font-semibold text-white">
        Crear mi espacio
      </button>
    </form>
  );
}
