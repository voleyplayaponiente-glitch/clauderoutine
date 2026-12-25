/**
 * Convierte un texto en un segmento seguro para nombres de archivo:
 * minúsculas, sin acentos ni diacríticos, y con los caracteres no
 * alfanuméricos reducidos a un único guion. Pensado para construir
 * nombres de descargas (PDF, CSV, JSON) a partir de nombres de torneo
 * o categoría que pueden contener espacios, acentos o símbolos.
 *
 * Ej.: "Torneo Demo Vóley Playa 2026" -> "torneo-demo-voley-playa-2026"
 *      "SUB-17"                        -> "sub-17"
 */
export function slugify(input: string, fallback = 'archivo'): string {
  const base = (input ?? '')
    .normalize('NFD') // separa los diacríticos de sus letras
    .replace(/[\u0300-\u036f]/g, '') // elimina los diacríticos (á->a, ñ->n…)
    .replace(/[^a-zA-Z0-9]+/g, '-') // todo lo no alfanumérico -> guion
    .replace(/-{2,}/g, '-') // colapsa guiones repetidos
    .replace(/^-+|-+$/g, '') // recorta guiones de los extremos
    .toLowerCase()
  return base || fallback
}
