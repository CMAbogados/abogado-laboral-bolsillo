/** Comprueba en las migraciones la regla del CLAUDE.md: toda tabla con RLS activado. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dir = join(__dirname, "..", "supabase", "migrations");
const sql = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .map((f) => readFileSync(join(dir, f), "utf8"))
  .join("\n")
  .replace(/--.*$/gm, ""); // sin comentarios

const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]);

describe("migraciones", () => {
  it("define tablas", () => {
    expect(tables.length).toBeGreaterThan(0);
  });

  it.each(tables)("la tabla %s tiene Row Level Security activado", (table) => {
    expect(sql).toContain(`alter table public.${table} enable row level security`);
  });

  it("solo usa auth.uid() dentro de app.current_user_id()", () => {
    expect(sql.match(/auth\.uid\(\)/g)?.length).toBe(1);
  });
});
