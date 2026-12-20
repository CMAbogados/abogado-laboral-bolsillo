/** Une el inicio de sesión del núcleo con las cookies de Next.js. */
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { createAuth } from "@/core/data/auth";
import type { CookieJar } from "@/core/auth/ports";

/** Para páginas, acciones y rutas del servidor. */
export async function getAuth() {
  const store = await cookies();
  const jar: CookieJar = {
    getAll: () => store.getAll(),
    setAll: (list) => {
      try {
        list.forEach(({ name, value, options }) => store.set(name, value, options));
      } catch {
        // En una página no se pueden escribir cookies; el proxy ya refresca la sesión.
      }
    },
  };
  return createAuth(jar);
}

/** Para el proxy: lee de la petición y escribe en la respuesta. */
export function getProxyAuth(request: NextRequest, response: () => NextResponse) {
  const jar: CookieJar = {
    getAll: () => request.cookies.getAll(),
    setAll: (list, headers) => {
      list.forEach(({ name, value }) => request.cookies.set(name, value));
      const res = response();
      list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      Object.entries(headers).forEach(([k, v]) => res.headers.set(k, v));
    },
  };
  return createAuth(jar);
}
