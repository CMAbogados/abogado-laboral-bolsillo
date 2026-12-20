/**
 * Inicio de sesión detrás de una interfaz del núcleo. La aplicación solo
 * conoce AuthService; el proveedor (hoy Supabase) vive en src/core/data/.
 */
export type AuthUser = { id: string; email: string };

export type CookieOptions = {
  path?: string;
  domain?: string;
  maxAge?: number;
  expires?: Date;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none" | boolean;
};

/** Acceso a las cookies de la petición, para que el núcleo no dependa de Next.js. */
export interface CookieJar {
  getAll(): { name: string; value: string }[];
  setAll(
    cookies: { name: string; value: string; options: CookieOptions }[],
    headers: Record<string, string>,
  ): void;
}

export interface AuthService {
  /** true si no hay proveedor configurado: se entra con un usuario de demostración. */
  readonly demo: boolean;
  getUser(): Promise<AuthUser | null>;
  /** Envía un enlace de acceso por email (sin contraseña). */
  sendLoginLink(email: string, redirectTo: string): Promise<void>;
  /** Completa el acceso con el código del enlace. */
  completeLogin(code: string): Promise<void>;
  signOut(): Promise<void>;
}

export const DEMO_USER: AuthUser = { id: "demo", email: "demo@ejemplo.es" };

/** Modo demostración: sin base de datos, siempre hay sesión. */
export function createDemoAuth(): AuthService {
  return {
    demo: true,
    async getUser() {
      return DEMO_USER;
    },
    async sendLoginLink() {},
    async completeLogin() {},
    async signOut() {},
  };
}

/** Solo permite volver a rutas internas tras el acceso (evita redirecciones abiertas). */
export function safeNext(next: string | null | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}
