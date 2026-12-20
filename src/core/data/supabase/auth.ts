import { createServerClient } from "@supabase/ssr";
import type { AuthService, CookieJar } from "../../auth/ports";

/** Adaptador de Supabase Auth: acceso por enlace mágico, sesión en cookies. */
export function createSupabaseAuth(url: string, key: string, cookies: CookieJar): AuthService {
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => cookies.getAll(),
      setAll: (list, headers) => cookies.setAll(list as Parameters<CookieJar["setAll"]>[0], headers),
    },
  });
  return {
    demo: false,
    async getUser() {
      const { data } = await db.auth.getUser();
      const u = data.user;
      return u ? { id: u.id, email: u.email ?? "" } : null;
    },
    async sendLoginLink(email, redirectTo) {
      const { error } = await db.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
      });
      if (error) throw new Error("No se pudo enviar el enlace de acceso");
    },
    async completeLogin(code) {
      const { error } = await db.auth.exchangeCodeForSession(code);
      if (error) throw new Error("El enlace de acceso no es válido o ha caducado");
    },
    async signOut() {
      await db.auth.signOut();
    },
  };
}
