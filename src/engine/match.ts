import type { CompetitionConfig, Match, ScoringOverride, SetResult } from '@/types'
import { BYE } from '@/types'

export interface MatchOutcome {
  played: boolean
  localSets: number
  visitanteSets: number
  localPuntos: number
  visitantePuntos: number
  winnerId?: string
  loserId?: string
  valid: boolean
  error?: string
}

export interface Scoring {
  alMejorDeTres: boolean
  puntosPorSet: number
  puntosSetDecisivo: number
  diferenciaDosPuntos: boolean
  resultadoLibre: boolean
}

/**
 * Puntuación efectiva: parte de la configuración de la categoría y aplica el
 * override del grupo cuando está definido (p. ej. grupos de 4 a 21 y de 5 a 15).
 */
export function effectiveScoring(config: CompetitionConfig, override?: ScoringOverride): Scoring {
  return {
    alMejorDeTres: override?.alMejorDeTres ?? config.alMejorDeTres,
    puntosPorSet: override?.puntosPorSet ?? config.puntosPorSet,
    puntosSetDecisivo: override?.puntosSetDecisivo ?? config.puntosSetDecisivo,
    diferenciaDosPuntos: override?.diferenciaDosPuntos ?? config.diferenciaDosPuntos,
    resultadoLibre: override?.resultadoLibre ?? config.resultadoLibre ?? false,
  }
}

/** Determine winner of a single set given points. Returns 'local' | 'visitante' | null. */
export function setWinner(set: SetResult): 'local' | 'visitante' | null {
  if (set.local === set.visitante) return null
  return set.local > set.visitante ? 'local' : 'visitante'
}

export function setsToWin(config: CompetitionConfig, override?: ScoringOverride): number {
  return effectiveScoring(config, override).alMejorDeTres ? 2 : 1
}

/** True when a team reference is the bye sentinel. */
export function isBye(id?: string): boolean {
  return id === BYE
}

/**
 * Compute the outcome of a match from its set results and the competition config.
 * Pure — no side effects. `override` applies per-group scoring when relevant.
 *
 * Byes: if exactly one side is the BYE sentinel and the other is a real team, the
 * real team auto-advances (played). If both sides are BYE, the bye propagates.
 */
export function computeOutcome(
  match: Match,
  config: CompetitionConfig,
  override?: ScoringOverride,
): MatchOutcome {
  const localBye = isBye(match.localId)
  const visitBye = isBye(match.visitanteId)
  if (localBye || visitBye) {
    const empty: MatchOutcome = {
      played: false,
      localSets: 0,
      visitanteSets: 0,
      localPuntos: 0,
      visitantePuntos: 0,
      valid: true,
    }
    if (localBye && visitBye) {
      // phantom match: bye advances
      return { ...empty, played: true, winnerId: BYE, loserId: BYE }
    }
    const realId = localBye ? match.visitanteId : match.localId
    if (!realId) return empty // the real side is not resolved yet
    return { ...empty, played: true, winnerId: realId, loserId: BYE }
  }

  const needed = setsToWin(config, override)
  let localSets = 0
  let visitanteSets = 0
  let localPuntos = 0
  let visitantePuntos = 0

  for (const set of match.sets) {
    localPuntos += set.local
    visitantePuntos += set.visitante
    const w = setWinner(set)
    if (w === 'local') localSets += 1
    else if (w === 'visitante') visitanteSets += 1
  }

  const decided = localSets >= needed || visitanteSets >= needed
  const winnerSide = localSets > visitanteSets ? 'local' : visitanteSets > localSets ? 'visitante' : null

  let winnerId: string | undefined
  let loserId: string | undefined
  if (decided && winnerSide) {
    winnerId = winnerSide === 'local' ? match.localId : match.visitanteId
    loserId = winnerSide === 'local' ? match.visitanteId : match.localId
  }

  return {
    played: match.status === 'finalizado' && decided,
    localSets,
    visitanteSets,
    localPuntos,
    visitantePuntos,
    winnerId,
    loserId,
    valid: match.sets.length === 0 || decided,
  }
}

/** Validate a set score against the point rules. Returns error message in Spanish or null. */
export function validateSet(
  set: SetResult,
  config: CompetitionConfig,
  esDecisivo: boolean,
  override?: ScoringOverride,
): string | null {
  const sc = effectiveScoring(config, override)
  const objetivo = esDecisivo ? sc.puntosSetDecisivo : sc.puntosPorSet
  const max = Math.max(set.local, set.visitante)
  const min = Math.min(set.local, set.visitante)
  if (set.local < 0 || set.visitante < 0) return 'Los puntos no pueden ser negativos.'
  if (set.local === set.visitante) return 'Un set no puede terminar en empate.'
  // Marcador libre: no se exige llegar al objetivo (p. ej. grupos que juegan a 15
  // frente a otros a 21); solo se exige diferencia de 2 puntos.
  if (!sc.resultadoLibre && max < objetivo) {
    return `El ganador del set debe llegar al menos a ${objetivo} puntos.`
  }
  if (sc.resultadoLibre || sc.diferenciaDosPuntos) {
    if (max - min < 2) return 'Debe haber una diferencia mínima de 2 puntos.'
  }
  return null
}

/** True when a match has a valid final result. */
export function isFinished(match: Match, config: CompetitionConfig, override?: ScoringOverride): boolean {
  if (isBye(match.localId) || isBye(match.visitanteId)) return computeOutcome(match, config, override).played
  if (match.status !== 'finalizado') return false
  return computeOutcome(match, config, override).played
}
