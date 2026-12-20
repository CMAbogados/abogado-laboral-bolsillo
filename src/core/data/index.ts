/**
 * Punto de entrada de la capa de datos. Elige proveedor: Supabase si hay
 * variables de entorno; si no, modo demostración en memoria.
 */
import { createDemoAuth, type AuthService, type CookieJar } from "../auth/ports";
import type { ModuleId } from "../registry/types";
import {
  createInMemoryCompaniesStore,
  createInMemoryCompanyModulesStore,
  createInMemoryEmployeesStore,
  type CompaniesStore,
  type CompanyModulesStore,
  type Employee,
  type EmployeesStore,
} from "./ports";
import { createSupabaseAuth } from "./supabase/auth";
import { createSupabaseCompaniesStore } from "./supabase/companies";
import { createSupabaseCompanyModulesStore } from "./supabase/companyModules";
import { createSupabaseEmployeesStore } from "./supabase/employees";
import { createSupabaseServerClient } from "./supabase/server";

export type DataContext = {
  demo: boolean;
  auth: AuthService;
  companies: CompaniesStore;
  companyModules: CompanyModulesStore;
  employees: EmployeesStore;
};

export type DemoSeed = { demoModules?: ModuleId[]; demoEmployees?: Omit<Employee, "companyId">[] };

export const DEMO_COMPANY = { id: "demo", name: "Talleres Ruiz, S.L.", taxId: null };

export function isAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

// En globalThis para que páginas y rutas del servidor compartan la misma demo en memoria.
const store = globalThis as typeof globalThis & { __demoContext?: DataContext };

function getDemoContext({ demoModules = [], demoEmployees = [] }: DemoSeed): DataContext {
  if (!store.__demoContext) {
    const companyModules = createInMemoryCompanyModulesStore({ [DEMO_COMPANY.id]: demoModules });
    store.__demoContext = {
      demo: true,
      auth: createDemoAuth(),
      companyModules,
      companies: createInMemoryCompaniesStore([DEMO_COMPANY], companyModules),
      employees: createInMemoryEmployeesStore(demoEmployees.map((e) => ({ ...e, companyId: DEMO_COMPANY.id }))),
    };
  }
  return store.__demoContext;
}

/** Crea el acceso a datos para una petición, con la sesión del usuario. */
export function createDataContext(cookies: CookieJar, demo: DemoSeed = {}): DataContext {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return getDemoContext(demo);
  const db = createSupabaseServerClient(url, key, cookies);
  return {
    demo: false,
    auth: createSupabaseAuth(db),
    companies: createSupabaseCompaniesStore(db),
    companyModules: createSupabaseCompanyModulesStore(db),
    employees: createSupabaseEmployeesStore(db),
  };
}

/** Solo autenticación (para el proxy). En modo demostración no toca los datos en memoria. */
export function createAuth(cookies: CookieJar): AuthService {
  return isAuthConfigured() ? createDataContext(cookies).auth : createDemoAuth();
}
