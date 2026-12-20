/**
 * Elige el proveedor de autenticación. Sin variables de entorno de Supabase
 * la aplicación funciona en modo demostración.
 */
import { createDemoAuth, type AuthService, type CookieJar } from "../auth/ports";
import { createSupabaseAuth } from "./supabase/auth";

export function createAuth(cookies: CookieJar): AuthService {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return createDemoAuth();
  return createSupabaseAuth(url, key, cookies);
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
