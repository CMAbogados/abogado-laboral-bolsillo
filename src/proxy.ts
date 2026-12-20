/**
 * Protege la aplicación: sin sesión, redirige a /acceso.
 * También renueva la sesión en cada petición.
 */
import { NextResponse, type NextRequest } from "next/server";
import { getProxyAuth } from "./app/auth";

const PUBLIC = ["/acceso", "/auth/"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const auth = getProxyAuth(request, () => {
    response = NextResponse.next({ request });
    return response;
  });
  if (auth.demo) return response;

  const user = await auth.getUser();
  const path = request.nextUrl.pathname;
  if (!user && !PUBLIC.some((p) => path.startsWith(p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/acceso";
    url.search = path === "/" ? "" : `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:png|svg|ico|jpg|webp)$).*)"],
};
