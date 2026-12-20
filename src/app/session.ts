/**
 * Composición: une el núcleo con los módulos instalados para la petición actual
 * (usuario con sesión y empresa seleccionada).
 */
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { createDataContext } from "@/core/data";
import type { Company } from "@/core/data/ports";
import { installedModules, moduleRegistry } from "@/modules";
import type { NavItem } from "@/shared/ui/AppShell";
import { requestCookieJar } from "./auth";
import { demoEmployeeSeed } from "./demo-data";

/** Cookie con la empresa elegida (para usuarios con varias, p. ej. gestorías). */
export const COMPANY_COOKIE = "empresa";

export const getData = cache(async () => {
  const jar = await requestCookieJar();
  await connection(); // datos por petición: la fecha de hoy se calcula en cada visita
  return createDataContext(jar, {
    demoModules: installedModules.map((m) => m.id),
    demoEmployees: demoEmployeeSeed(),
  });
});

/** Empresa actual. Si el usuario aún no tiene ninguna, va al alta. */
export const getCurrentCompany = cache(async (): Promise<Company> => {
  const data = await getData();
  const list = await data.companies.listMine();
  if (list.length === 0) redirect("/alta");
  const chosen = (await cookies()).get(COMPANY_COOKIE)?.value;
  return list.find((c) => c.id === chosen) ?? list[0];
});

const getEnabledModules = cache(async () => {
  const [data, company] = await Promise.all([getData(), getCurrentCompany()]);
  return data.companyModules.listEnabled(company.id);
});

/** Menú: secciones del núcleo + las de los módulos activos + el abogado. */
export async function getNav(): Promise<NavItem[]> {
  const enabled = await getEnabledModules();
  return [
    { path: "/", label: "Inicio", icon: "home" },
    { path: "/plantilla", label: "Plantilla", icon: "people" },
    ...moduleRegistry.menuFor(enabled),
    { path: "/abogado", label: "Abogado", icon: "scale" },
  ];
}

export async function isModuleEnabled(moduleId: string) {
  return (await getEnabledModules()).includes(moduleId);
}

/** Si el módulo no está activo para la empresa, la ruta no existe (404). */
export async function requireModule(moduleId: string) {
  if (!(await isModuleEnabled(moduleId))) notFound();
}
