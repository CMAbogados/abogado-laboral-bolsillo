import { afterEach, describe, expect, it, vi } from "vitest";
import { createDemoAuth, isValidEmail, safeNext } from "@/core/auth/ports";
import { createAuth, isAuthConfigured } from "@/core/data/auth";

const jar = { getAll: () => [], setAll: () => {} };

describe("inicio de sesión", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sin Supabase configurado funciona en modo demostración", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const auth = createAuth(jar);
    expect(isAuthConfigured()).toBe(false);
    expect(auth.demo).toBe(true);
    expect(await auth.getUser()).not.toBeNull();
  });

  it("con Supabase configurado usa el proveedor real y sin cookies no hay sesión", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://ejemplo.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "clave-publica");
    const auth = createAuth(jar);
    expect(auth.demo).toBe(false);
    expect(await auth.getUser()).toBeNull();
  });

  it("solo redirige a rutas internas tras el acceso", () => {
    expect(safeNext("/plantilla?x=1")).toBe("/plantilla?x=1");
    expect(safeNext("https://malo.com")).toBe("/");
    expect(safeNext("//malo.com")).toBe("/");
    expect(safeNext("/\\malo.com")).toBe("/");
    expect(safeNext(null)).toBe("/");
  });

  it("valida el email", () => {
    expect(isValidEmail("ana@empresa.es")).toBe(true);
    expect(isValidEmail("ana@empresa")).toBe(false);
    expect(isValidEmail("ana empresa.es")).toBe(false);
  });

  it("el modo demo nunca cierra la app", async () => {
    const demo = createDemoAuth();
    await demo.signOut();
    expect(await demo.getUser()).not.toBeNull();
  });
});
