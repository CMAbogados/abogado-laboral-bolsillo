/**
 * Vigila las reglas de modularidad del CLAUDE.md:
 * - el núcleo no importa módulos,
 * - un módulo no importa otro módulo ni el interior del núcleo (solo @/core/api),
 * - solo src/core/data importa Supabase.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "src");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(name) ? [p] : [];
  });
}

function imports(file: string): string[] {
  const code = readFileSync(file, "utf8");
  return [...code.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
}

const all = files(SRC).map((f) => ({ path: relative(SRC, f).split(sep).join("/"), imports: imports(f) }));

describe("arquitectura modular", () => {
  it("el núcleo no importa ningún módulo", () => {
    const bad = all
      .filter((f) => f.path.startsWith("core/"))
      .filter((f) => f.imports.some((i) => i.startsWith("@/modules") || i.includes("/modules/")));
    expect(bad.map((f) => f.path)).toEqual([]);
  });

  it("un módulo solo importa su propio código, @/core/api y @/shared", () => {
    const bad = all
      .filter((f) => f.path.startsWith("modules/") && f.path !== "modules/index.ts")
      .flatMap((f) => {
        const own = f.path.split("/")[1];
        return f.imports
          .filter((i) => i.startsWith("@/"))
          .filter(
            (i) =>
              i !== "@/core/api" &&
              !i.startsWith("@/shared/") &&
              !i.startsWith(`@/modules/${own}/`),
          )
          .map((i) => `${f.path} -> ${i}`);
      });
    expect(bad).toEqual([]);
  });

  it("solo la capa de datos del núcleo importa Supabase", () => {
    const bad = all
      .filter((f) => !f.path.startsWith("core/data/"))
      .filter((f) => f.imports.some((i) => i.includes("supabase")));
    expect(bad.map((f) => f.path)).toEqual([]);
  });
});
