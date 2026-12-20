import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "../../auth";

/** Cierra la sesión (solo POST, para que ningún enlace la cierre por error). */
export async function POST(request: NextRequest) {
  await (await getAuth()).signOut();
  return NextResponse.redirect(new URL("/acceso", request.url), 303);
}
