/**
 * Carta de inicio de expediente contradictorio.
 * PLANTILLA PROVISIONAL: se sustituirá por el modelo de CM Abogados.
 * Huecos: {{empresa}} {{lugar}} {{fecha}} {{trabajador}} {{hechos}} {{dias}} {{fecha_limite}}
 */
export const inicioExpediente = `{{empresa}}

En {{lugar}}, a {{fecha}}

A la atención de D./D.ª {{trabajador}}

Asunto: Apertura de expediente contradictorio

Por medio de la presente, la empresa le comunica la apertura de un expediente contradictorio con motivo de los siguientes hechos, que podrían ser constitutivos de una falta laboral:

{{hechos}}

Antes de adoptar cualquier decisión, la empresa quiere conocer su versión. Para ello, dispone de un plazo de {{dias}} días hábiles, es decir, hasta el {{fecha_limite}} inclusive, para presentar por escrito las alegaciones que considere oportunas y aportar o proponer las pruebas que estime convenientes.

Transcurrido dicho plazo, la empresa resolverá lo que proceda, teniendo en cuenta las alegaciones que, en su caso, haya presentado.

Atentamente,

Por la empresa,

Recibí el {{fecha}}:

Fdo.: {{trabajador}}`;

export function rellenar(plantilla: string, datos: Record<string, string>): string {
  return plantilla.replace(/\{\{(\w+)\}\}/g, (_, k: string) => datos[k]?.trim() || `[${k.replace(/_/g, " ")}]`);
}
