import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CookieJar } from "../../auth/ports";

/**
 * Cliente de Supabase con la sesión del usuario (cookies) y la clave pública.
 * La seguridad la garantiza Row Level Security, no esta clave.
 */
export function createSupabaseServerClient(url: string, key: string, cookies: CookieJar): SupabaseClient {
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookies.getAll(),
      setAll: (list, headers) => cookies.setAll(list as Parameters<CookieJar["setAll"]>[0], headers),
    },
  });
}
