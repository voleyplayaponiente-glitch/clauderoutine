// Interpretación de las celdas de la plantilla Excel del cuadrante mensual.
// Función pura (sin Excel ni base de datos) para poder probarla a fondo.
import type { SituacionDia } from './types'

export interface CeldaInterpretada {
  situacion: SituacionDia
  entrada1: string | null
  salida1: string | null
  entrada2: string | null
  salida2: string | null
}

export type ResultadoCelda =
  | { tipo: 'vacia' } // no tocar ese día
  | { tipo: 'ok'; turno: CeldaInterpretada }
  | { tipo: 'error'; motivo: string }

const PALABRAS: Record<string, SituacionDia> = {
  l: 'libre',
  libre: 'libre',
  descanso: 'libre',
  v: 'vacaciones',
  vac: 'vacaciones',
  vacaciones: 'vacaciones',
  b: 'baja',
  baja: 'baja',
  f: 'festivo',
  festivo: 'festivo',
  p: 'permiso',
  permiso: 'permiso'
}

function normalizaHora(h: string, m: string | undefined): string | null {
  const hh = Number(h)
  const mm = m === undefined ? 0 : Number(m)
  if (!Number.isInteger(hh) || hh < 0 || hh > 23) return null
  if (!Number.isInteger(mm) || mm < 0 || mm > 59) return null
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

/**
 * Interpreta el texto de una celda del cuadrante:
 * - vacío → no cambiar el día
 * - L / LIBRE / DESCANSO · V / VACACIONES · B / BAJA · F / FESTIVO · P / PERMISO
 * - un horario: «10:00-16:00», «10-16», «10 a 16», «10.00-16.00»
 * - turno partido: «10:00-14:00 y 16:00-21:00» (también con «/» o «+»)
 */
export function parsearCeldaTurno(texto: unknown): ResultadoCelda {
  const bruto = String(texto ?? '').trim()
  if (!bruto) return { tipo: 'vacia' }

  const palabra = bruto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '')
  if (palabra && PALABRAS[palabra]) {
    return {
      tipo: 'ok',
      turno: {
        situacion: PALABRAS[palabra],
        entrada1: null,
        salida1: null,
        entrada2: null,
        salida2: null
      }
    }
  }

  // Horarios: «10:00-16:00», «10-16», «10,30-16», «10 a 16», dos tramos con y / + /
  const t = bruto.toLowerCase().replace(/(\d)[.,](\d{2})\b/g, '$1:$2')
  const re = /(\d{1,2})(?::(\d{2}))?\s*(?:-|–|—|a|hasta)\s*(\d{1,2})(?::(\d{2}))?/g
  const tramos: Array<[string, string]> = []
  let m: RegExpExecArray | null
  while ((m = re.exec(t)) !== null) {
    const ini = normalizaHora(m[1], m[2])
    const fin = normalizaHora(m[3], m[4])
    if (!ini || !fin) return { tipo: 'error', motivo: `hora fuera de rango en «${bruto}»` }
    if (fin <= ini) return { tipo: 'error', motivo: `la salida no es posterior a la entrada en «${bruto}»` }
    tramos.push([ini, fin])
  }
  if (tramos.length === 0) return { tipo: 'error', motivo: `no se entiende «${bruto}»` }
  if (tramos.length > 2) return { tipo: 'error', motivo: `más de dos tramos en «${bruto}»` }
  if (tramos.length === 2 && tramos[1][0] < tramos[0][1]) {
    return { tipo: 'error', motivo: `los tramos se solapan en «${bruto}»` }
  }
  return {
    tipo: 'ok',
    turno: {
      situacion: 'trabaja',
      entrada1: tramos[0][0],
      salida1: tramos[0][1],
      entrada2: tramos[1]?.[0] ?? null,
      salida2: tramos[1]?.[1] ?? null
    }
  }
}
