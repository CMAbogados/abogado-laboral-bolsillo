import { describe, expect, it } from "vitest";
import {
  indemnizacionImprocedente,
  mesesProrrateados,
  riesgoNulidad,
  riesgoPlazo,
  riesgoPrescripcion,
  sumarDiasHabiles,
} from "@/modules/extincion/logic/expediente";
import { inicioExpediente, rellenar } from "@/modules/extincion/templates/inicio-expediente";

describe("expediente contradictorio", () => {
  it("cuenta días hábiles saltando el fin de semana", () => {
    expect(sumarDiasHabiles("2026-12-18", 3)).toBe("2026-12-23"); // viernes + 3 hábiles = miércoles
    expect(sumarDiasHabiles("2026-12-21", 0)).toBe("2026-12-21");
  });

  it("avisa del riesgo si solo se da el mismo día", () => {
    expect(riesgoPlazo(0).riesgo).toBe("alto");
    expect(riesgoPlazo(1).riesgo).toBe("medio");
    expect(riesgoPlazo(2).mensaje).toContain("defendible");
    expect(riesgoPlazo(3).riesgo).toBe("bajo");
    expect(riesgoPlazo(3, 5).riesgo).toBe("alto");
  });

  it("detecta faltas que ya no se pueden sancionar", () => {
    expect(riesgoPrescripcion("2026-10-01", null, "2026-12-20").riesgo).toBe("alto");
    expect(riesgoPrescripcion("2026-11-01", null, "2026-12-20").riesgo).toBe("medio");
    expect(riesgoPrescripcion("2026-12-15", null, "2026-12-20").riesgo).toBe("bajo");
    expect(riesgoPrescripcion("2026-12-15", "2026-05-01", "2026-12-20").riesgo).toBe("alto");
  });

  it("riesgo de nulidad: un sí es alto, un no sé es medio", () => {
    expect(riesgoNulidad({ embarazo: "no", baja: "no" }).riesgo).toBe("bajo");
    expect(riesgoNulidad({ baja: "nose" }).riesgo).toBe("medio");
    expect(riesgoNulidad({ baja: "si" })).toMatchObject({ riesgo: "alto", motivos: ["baja"] });
  });
});

describe("indemnización por despido improcedente", () => {
  it("prorratea por meses (fracción = mes completo)", () => {
    expect(mesesProrrateados("2020-03-15", "2026-03-15")).toBe(72);
    expect(mesesProrrateados("2020-03-15", "2026-03-16")).toBe(73);
  });

  it("33 días por año en contratos desde 2012", () => {
    const r = indemnizacionImprocedente("2020-01-01", "2026-01-01", 36_500); // 6 años, 100 €/día
    expect(r.dias).toBe(198);
    expect(r.importe).toBe(19_800);
    expect(r.topeAplicado).toBe(false);
  });

  it("tope de 24 mensualidades (720 días)", () => {
    const r = indemnizacionImprocedente("2013-01-01", "2040-01-01", 36_500);
    expect(r.dias).toBe(720);
    expect(r.topeAplicado).toBe(true);
  });

  it("contratos anteriores a 2012: 45 días por año hasta el 12/02/2012", () => {
    const r = indemnizacionImprocedente("2010-02-12", "2014-02-12", 36_500); // 2 años a 45 + 2 a 33
    expect(r.dias).toBe(156);
  });
});

describe("carta", () => {
  it("rellena la plantilla y marca los huecos vacíos", () => {
    const t = rellenar(inicioExpediente, { trabajador: "Marta López", dias: "3" });
    expect(t).toContain("D./D.ª Marta López");
    expect(t).toContain("3 días hábiles");
    expect(t).toContain("[fecha limite]");
  });
});

describe("detectarIndicios", () => {
  it("encuentra indicios en un correo, sin tildes ni mayúsculas", async () => {
    const { detectarIndicios } = await import("@/modules/extincion/logic/expediente");
    const ids = detectarIndicios("Hola, os recuerdo que presenté una RECLAMACIÓN por las horas extra y que tengo pedida la adaptación del puesto por la mutua.").map((i) => i.id);
    expect(ids).toEqual(expect.arrayContaining(["reclamacion", "adaptacion"]));
    expect(ids).not.toContain("embarazo");
    expect(detectarIndicios("Presenté una RECLAMACIÓN")[0].palabra).toBe("RECLAMACIÓN");
  });
  it("no encuentra nada en un texto neutro", async () => {
    const { detectarIndicios } = await import("@/modules/extincion/logic/expediente");
    expect(detectarIndicios("Llegó tarde tres días seguidos sin avisar.")).toEqual([]);
  });
});
