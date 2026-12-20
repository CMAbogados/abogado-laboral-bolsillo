import { NextResponse, type NextRequest } from "next/server";
import { validateNewCompany } from "@/core/data/ports";
import { installedModules } from "@/modules";
import { COMPANY_COOKIE, getData } from "../../session";

/** Recibe el formulario de /alta y crea la empresa con todos los módulos activos. */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const taxId = String(form.get("taxId") ?? "").trim().toUpperCase();
  const back = new URL("/alta", request.url);

  const invalid = validateNewCompany(name, taxId);
  if (invalid) {
    back.searchParams.set("error", invalid);
    return NextResponse.redirect(back, 303);
  }
  try {
    const data = await getData();
    const id = await data.companies.create({
      name,
      taxId: taxId || null,
      modules: installedModules.map((m) => m.id),
    });
    const res = NextResponse.redirect(new URL("/", request.url), 303);
    res.cookies.set(COMPANY_COOKIE, id, { path: "/", httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365 });
    return res;
  } catch {
    back.searchParams.set("error", "crear");
    return NextResponse.redirect(back, 303);
  }
}
