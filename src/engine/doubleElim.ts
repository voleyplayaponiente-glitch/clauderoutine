import type { BracketDivision, CompetitionConfig, Group, Match } from '@/types'
import { BYE } from '@/types'
import { uid } from './id'
import { groupLabel } from './groups'
import { computeOutcome } from './match'

export interface Seed {
  grupoIndex: number
  rank: number
}

function seedLabel(ref: Seed): string {
  return `${ref.rank}º ${groupLabel(ref.grupoIndex)}`
}

/** Smallest power of two ≥ n. */
export function nextPow2(n: number): number {
  let p = 1
  while (p < n) p *= 2
  return p
}

/**
 * Standard single-elimination seeding order for a bracket of size P (power of 2).
 * Returns an array of length P with seed numbers (1-indexed); first-round pairs are
 * (order[2j], order[2j+1]). Favorites are spread so top seeds meet late.
 */
export function standardSeedOrder(P: number): number[] {
  if (P < 1) return []
  let order = [1]
  while (order.length < P) {
    const n = order.length * 2
    const next: number[] = []
    for (const s of order) {
      next.push(s)
      next.push(n + 1 - s)
    }
    order = next
  }
  return order
}

interface Ctx {
  matches: Match[]
  num: number
}

function mk(ctx: Ctx, partial: Partial<Match> & Pick<Match, 'bracketSlot'>): Match {
  const match: Match = {
    id: uid('k'),
    numero: ctx.num++,
    phase: 'cuadro',
    sets: [],
    status: 'pendiente',
    localPlaceholder: 'Por definir',
    visitantePlaceholder: 'Por definir',
    ...partial,
  }
  ctx.matches.push(match)
  return match
}

/**
 * Reparte los equipos clasificados de los grupos en divisiones Oro y Plata.
 * Por defecto (`primeros_de_grupo`): los `clasificadosPorGrupo` primeros de cada
 * grupo van a Oro (son los cabezas de serie del cuadro Oro) y el resto a Plata.
 * Devuelve listas de seeds (grupoIndex + rank) en orden de siembra.
 */
export function seedDivisions(
  groups: Group[],
  config: CompetitionConfig,
): { oro: Seed[]; plata: Seed[] } {
  const q = Math.max(1, config.clasificadosPorGrupo)
  const oro: Seed[] = []
  const plata: Seed[] = []
  const maxSize = Math.max(0, ...groups.map((g) => g.teamIds.length))
  // rank-major: todos los 1.º (por grupo), luego los 2.º, etc.
  for (let rank = 1; rank <= maxSize; rank++) {
    for (let gi = 0; gi < groups.length; gi++) {
      if (rank > groups[gi].teamIds.length) continue
      const seed: Seed = { grupoIndex: gi, rank }
      if (rank <= q) oro.push(seed)
      else plata.push(seed)
    }
  }
  return { oro, plata }
}

/**
 * Genera el cuadro de doble eliminación de una división (Oro o Plata):
 * cuadro de ganadores (WB), cuadro de perdedores (LB) y gran final. Los enlaces
 * `winnerTo`/`loserTo` propagan ganadores y perdedores automáticamente. Admite un
 * número de equipos que no sea potencia de 2 mediante byes (sentinela BYE).
 */
export function generateDivision(entrants: Seed[], division: BracketDivision, ctx: Ctx): void {
  const N = entrants.length
  if (N < 2) return

  const gf = `${division}:GF`

  // Caso degenerado: 2 equipos → un único partido (sin cuadro de perdedores ni bronce).
  if (N === 2) {
    mk(ctx, {
      bracketSlot: gf,
      division,
      bracketType: 'grand_final',
      ronda: 0,
      rondaEtiqueta: 'Final',
      seedLocal: entrants[0],
      seedVisitante: entrants[1],
      localPlaceholder: seedLabel(entrants[0]),
      visitantePlaceholder: seedLabel(entrants[1]),
    })
    return
  }

  const P = nextPow2(N)
  const k = Math.log2(P) // rondas del cuadro de ganadores
  const lbRounds = 2 * (k - 1)
  const wbSlot = (r: number, j: number) => `${division}:W${r}:${j}`
  const lbSlot = (r: number, j: number) => `${division}:L${r}:${j}`
  const order = standardSeedOrder(P)

  // ---- Cuadro de ganadores (Winners Bracket) ----
  for (let r = 1; r <= k; r++) {
    const count = P / Math.pow(2, r)
    for (let j = 0; j < count; j++) {
      const m: Partial<Match> & Pick<Match, 'bracketSlot'> = {
        bracketSlot: wbSlot(r, j),
        division,
        bracketType: 'winners',
        ronda: r,
        rondaEtiqueta: r === k ? 'Final cuadro ganadores' : `Ganadores · ronda ${r}`,
      }
      if (r === 1) {
        const a = order[2 * j]
        const b = order[2 * j + 1] // a < b siempre; los byes caen en el lado alto
        m.seedLocal = entrants[a - 1]
        m.localPlaceholder = seedLabel(entrants[a - 1])
        if (b <= N) {
          m.seedVisitante = entrants[b - 1]
          m.visitantePlaceholder = seedLabel(entrants[b - 1])
        } else {
          m.visitanteId = BYE
          m.visitantePlaceholder = 'BYE'
        }
      }
      // ganador avanza en el WB (o a la gran final)
      if (r < k) {
        m.winnerTo = wbSlot(r + 1, Math.floor(j / 2))
        m.winnerToSide = j % 2 === 0 ? 'local' : 'visitante'
      } else {
        m.winnerTo = gf
        m.winnerToSide = 'local'
      }
      // perdedor cae al LB
      if (r === 1) {
        m.loserTo = lbSlot(1, Math.floor(j / 2))
        m.loserToSide = j % 2 === 0 ? 'local' : 'visitante'
      } else {
        m.loserTo = lbSlot(2 * (r - 1), j)
        m.loserToSide = 'visitante'
      }
      mk(ctx, m)
    }
  }

  // ---- Cuadro de perdedores (Losers Bracket) ----
  // Rondas impares = menores (emparejan supervivientes del LB); pares = mayores
  // (reciben a los perdedores que caen del WB). Última ronda = final del LB.
  for (let r = 1; r <= lbRounds; r++) {
    const i = Math.ceil(r / 2)
    const count = P / Math.pow(2, i + 1)
    for (let j = 0; j < count; j++) {
      const m: Partial<Match> & Pick<Match, 'bracketSlot'> = {
        bracketSlot: lbSlot(r, j),
        division,
        bracketType: 'losers',
        ronda: r,
        rondaEtiqueta: r === lbRounds ? 'Final cuadro perdedores' : `Perdedores · ronda ${r}`,
      }
      if (r === lbRounds) {
        m.winnerTo = gf
        m.winnerToSide = 'visitante'
      } else if (r % 2 === 1) {
        // ronda menor → siguiente ronda mayor 1:1 (lado local)
        m.winnerTo = lbSlot(r + 1, j)
        m.winnerToSide = 'local'
      } else {
        // ronda mayor → siguiente ronda menor, emparejando
        m.winnerTo = lbSlot(r + 1, Math.floor(j / 2))
        m.winnerToSide = j % 2 === 0 ? 'local' : 'visitante'
      }
      mk(ctx, m)
    }
  }

  // ---- Gran final ----
  mk(ctx, {
    bracketSlot: gf,
    division,
    bracketType: 'grand_final',
    ronda: k + 1,
    rondaEtiqueta: 'Gran final',
  })
}

/** Genera las divisiones Oro y Plata a partir de los grupos. */
export function generateDoubleElimination(
  groups: Group[],
  config: CompetitionConfig,
  startNumber: number,
): Match[] {
  const ctx: Ctx = { matches: [], num: startNumber }
  const { oro, plata } = seedDivisions(groups, config)
  generateDivision(oro, 'oro', ctx)
  generateDivision(plata, 'plata', ctx)
  return ctx.matches
}

export interface Podio {
  oro?: string
  plata?: string
  bronce?: string
}

/** Podio de una división: oro (campeón gran final), plata (subcampeón), bronce (perdedor final LB). */
export function podio(matches: Match[], config: CompetitionConfig, division: BracketDivision): Podio {
  const dm = matches.filter((m) => m.division === division)
  const gf = dm.find((m) => m.bracketType === 'grand_final')
  const res: Podio = {}
  if (!gf) return res
  const o = computeOutcome(gf, config)
  if (o.played && o.winnerId && o.winnerId !== BYE) {
    res.oro = o.winnerId
    if (o.loserId && o.loserId !== BYE) res.plata = o.loserId
  }
  const lbFinal = dm.find((m) => m.bracketType === 'losers' && m.winnerTo === gf.bracketSlot)
  if (lbFinal) {
    const lo = computeOutcome(lbFinal, config)
    if (lo.played && lo.loserId && lo.loserId !== BYE) res.bronce = lo.loserId
  }
  return res
}
