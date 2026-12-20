/** Une el inicio de sesión y los datos del núcleo con las cookies de Next.js. */
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { createAuth } from "@/core/data";
import type { CookieJar } from "@/core/auth/ports";

/** Cookies de la petición para páginas, acciones y rutas del servidor. */
export async function requestCookieJar(): Promise<CookieJar> {
  const store = await cookies();
  return {
    getAll: () => store.getAll(),
    setAll: (list) => {
      try {
        list.forEach(({ name, value, options }) => store.set(name, value, options));
      } catch {
        // En una página no se pueden escribir cookies; el proxy ya refresca la sesión.
      }
    },
  };
}

export async function getAuth() {
  return createAuth(await requestCookieJar());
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
