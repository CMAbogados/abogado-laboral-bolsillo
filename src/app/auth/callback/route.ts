import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/core/auth/ports";
import { getAuth } from "../../auth";

/** Destino del enlace del email: abre la sesión y vuelve a la app. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  try {
    if (!code) throw new Error("sin código");
    await (await getAuth()).completeLogin(code);
    return NextResponse.redirect(new URL(next, request.url));
  } catch {
    return NextResponse.redirect(new URL("/acceso?error=enlace", request.url));
  }
}
