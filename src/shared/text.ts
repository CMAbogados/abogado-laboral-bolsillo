/** Iniciales para avatares: "Marta López" → "ML", "Talleres Ruiz, S.L." → "TR". */
export function initials(name: string): string {
  const words = name
    .replace(/[,.]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !/^(sl|sa|slu|de|del|la|y)$/i.test(w));
  return (words.slice(0, 2).map((w) => w[0]).join("") || name.slice(0, 2)).toUpperCase();
}
