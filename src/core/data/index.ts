/**
 * Punto de entrada de la capa de datos. Elige proveedor: Supabase si hay
 * variables de entorno; si no, modo demostración en memoria.
 */
import { createDemoAuth, type AuthService, type CookieJar } from "../auth/ports";
import type { ModuleId } from "../registry/types";
import {
  createInMemoryCompaniesStore,
  createInMemoryCompanyModulesStore,
  type CompaniesStore,
  type CompanyModulesStore,
} from "./ports";
import { createSupabaseAuth } from "./supabase/auth";
import { createSupabaseCompaniesStore } from "./supabase/companies";
import { createSupabaseCompanyModulesStore } from "./supabase/companyModules";
import { createSupabaseServerClient } from "./supabase/server";

export type DataContext = {
  demo: boolean;
  auth: AuthService;
  companies: CompaniesStore;
  companyModules: CompanyModulesStore;
};

export const DEMO_COMPANY = { id: "demo", name: "Talleres Ruiz, S.L.", taxId: null };

export function isAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

let demoContext: DataContext | null = null;

function getDemoContext(demoModules: ModuleId[]): DataContext {
  if (!demoContext) {
    const companyModules = createInMemoryCompanyModulesStore({ [DEMO_COMPANY.id]: demoModules });
    demoContext = {
      demo: true,
      auth: createDemoAuth(),
      companyModules,
      companies: createInMemoryCompaniesStore([DEMO_COMPANY], companyModules),
    };
  }
  return demoContext;
}

/** Crea el acceso a datos para una petición, con la sesión del usuario. */
export function createDataContext(cookies: CookieJar, opts: { demoModules?: ModuleId[] } = {}): DataContext {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return getDemoContext(opts.demoModules ?? []);
  const db = createSupabaseServerClient(url, key, cookies);
  return {
    demo: false,
    auth: createSupabaseAuth(db),
    companies: createSupabaseCompaniesStore(db),
    companyModules: createSupabaseCompanyModulesStore(db),
  };
}

export function createAuth(cookies: CookieJar): AuthService {
  return createDataContext(cookies).auth;
}
