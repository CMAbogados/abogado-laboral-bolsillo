import { NextResponse, type NextRequest } from "next/server";
import { validateNewEmployee, type NewEmployee } from "@/core/data/ports";
import { getCurrentCompany, getData } from "../../../session";

/** Recibe el formulario de /plantilla/nueva y guarda el empleado en la empresa actual. */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const text = (k: string) => String(form.get(k) ?? "").trim() || null;
  const input: NewEmployee = {
    fullName: text("fullName") ?? "",
    jobTitle: text("jobTitle"),
    department: text("department"),
    contractType: text("contractType"),
    collectiveAgreement: text("collectiveAgreement"),
    startDate: text("startDate"),
    probationEnd: text("probationEnd"),
    workerRepresentative: form.get("workerRepresentative") === "on",
  };
  const back = new URL("/plantilla/nueva", request.url);
  const invalid = validateNewEmployee(input);
  if (invalid) {
    back.searchParams.set("error", invalid);
    return NextResponse.redirect(back, 303);
  }
  let id: string;
  try {
    const [data, company] = await Promise.all([getData(), getCurrentCompany()]);
    id = await data.employees.create(company.id, input);
  } catch {
    back.searchParams.set("error", "guardar");
    return NextResponse.redirect(back, 303);
  }
  return NextResponse.redirect(new URL(`/plantilla/${id}`, request.url), 303);
}
