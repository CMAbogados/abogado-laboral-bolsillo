import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthService } from "../../auth/ports";

/** Adaptador de Supabase Auth: acceso por enlace mágico, sesión en cookies. */
export function createSupabaseAuth(db: SupabaseClient): AuthService {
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
