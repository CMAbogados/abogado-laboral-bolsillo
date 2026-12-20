import { NextResponse, type NextRequest } from "next/server";
import { isValidEmail, safeNext } from "@/core/auth/ports";
import { getAuth } from "../../auth";

/** Recibe el formulario de /acceso y envía el enlace por email. */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const next = safeNext(String(form.get("next") ?? ""));
  const back = new URL("/acceso", request.url);
  if (next !== "/") back.searchParams.set("next", next);

  if (!isValidEmail(email)) {
    back.searchParams.set("error", "email");
    return NextResponse.redirect(back, 303);
  }
  try {
    const callback = new URL("/auth/callback", request.url);
    callback.searchParams.set("next", next);
    await (await getAuth()).sendLoginLink(email, callback.toString());
    back.searchParams.set("enviado", "1");
  } catch {
    back.searchParams.set("error", "envio");
  }
  return NextResponse.redirect(back, 303);
}
