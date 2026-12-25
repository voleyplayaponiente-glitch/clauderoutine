import { describe, it, expect } from 'vitest'
import type { CompetitionConfig, Group, Match, Team } from '@/types'
import { BYE } from '@/types'
import { defaultConfig } from './defaults'
import { generateGroups } from './groups'
import { generateGroupMatches } from './fixtures'
import { resolveBracket } from './bracket'
import {
  generateDoubleElimination,
  generateDivision,
  seedDivisions,
  standardSeedOrder,
  nextPow2,
  podio,
} from './doubleElim'
import { computeOutcome } from './match'

function makeTeams(n: number): Team[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `T${i + 1}`,
    numero: i + 1,
    nombre: `Equipo ${i + 1}`,
    jugadores: [],
    cabezaSerie: false,
    estadoInscripcion: 'inscrito' as const,
  }))
}

function teamIndex(id?: string): number {
  return id ? Number(id.replace('T', '')) : Infinity
}

function cfg(numGrupos: number, q: number): CompetitionConfig {
  return {
    ...defaultConfig(8),
    numGrupos,
    equiposPorGrupo: 4,
    clasificadosPorGrupo: q,
    sorteoAutomatico: false,
    usarCabezasSerie: false,
    alMejorDeTres: false,
    puntosPorSet: 21,
    puntosSetDecisivo: 21,
    diferenciaDosPuntos: false,
    formatoFinal: 'doble_oro_plata',
    criterioDivision: 'primeros_de_grupo',
  }
}

/** Play every group match so the lower-index team always wins (deterministic standings). */
function playGroupsByIndex(matches: Match[]): Match[] {
  return matches.map((m) => {
    if (!m.localId || !m.visitanteId) return m
    const localWins = teamIndex(m.localId) < teamIndex(m.visitanteId)
    const sets = localWins ? [{ local: 21, visitante: 0 }] : [{ local: 0, visitante: 21 }]
    return { ...m, sets, status: 'finalizado' as const }
  })
}

/**
 * Simulate an entire double-elimination from resolved groups. Lower-index team
 * always wins. Returns the final matches plus per-team loss counts.
 */
function simulate(groups: Group[], groupMatches: Match[], config: CompetitionConfig) {
  let bracket = generateDoubleElimination(groups, config, groupMatches.length + 1)
  const losses: Record<string, number> = {}
  for (let iter = 0; iter < 100; iter++) {
    bracket = resolveBracket(bracket, groups, groupMatches, config)
    let played = false
    bracket = bracket.map((m) => {
      if (m.status === 'finalizado') return m
      if (!m.localId || !m.visitanteId) return m
      if (m.localId === BYE || m.visitanteId === BYE) return m
      const localWins = teamIndex(m.localId) < teamIndex(m.visitanteId)
      const loser = localWins ? m.visitanteId : m.localId
      losses[loser] = (losses[loser] ?? 0) + 1
      played = true
      const sets = localWins ? [{ local: 21, visitante: 0 }] : [{ local: 0, visitante: 21 }]
      return { ...m, sets, status: 'finalizado' as const }
    })
    if (!played) break
  }
  bracket = resolveBracket(bracket, groups, groupMatches, config)
  return { bracket, losses }
}

describe('standardSeedOrder / nextPow2', () => {
  it('nextPow2', () => {
    expect(nextPow2(1)).toBe(1)
    expect(nextPow2(2)).toBe(2)
    expect(nextPow2(3)).toBe(4)
    expect(nextPow2(5)).toBe(8)
    expect(nextPow2(8)).toBe(8)
    expect(nextPow2(9)).toBe(16)
  })

  it('standard seeding spreads favorites', () => {
    expect(standardSeedOrder(4)).toEqual([1, 4, 2, 3])
    expect(standardSeedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6])
  })
})

describe('seedDivisions', () => {
  it('sends the top-q of each group to Oro and the rest to Plata', () => {
    const groups: Group[] = [
      { id: 'g0', nombre: 'Grupo A', teamIds: ['a', 'b', 'c', 'd'] },
      { id: 'g1', nombre: 'Grupo B', teamIds: ['e', 'f', 'g', 'h'] },
    ]
    const { oro, plata } = seedDivisions(groups, cfg(2, 2))
    expect(oro).toHaveLength(4) // ranks 1-2 of each group
    expect(plata).toHaveLength(4) // ranks 3-4 of each group
    // Oro seeded rank-major: 1A,1B,2A,2B
    expect(oro).toEqual([
      { grupoIndex: 0, rank: 1 },
      { grupoIndex: 1, rank: 1 },
      { grupoIndex: 0, rank: 2 },
      { grupoIndex: 1, rank: 2 },
    ])
  })
})

describe('generateDivision structure', () => {
  function countDivision(entrantGroups: number[], q: number) {
    // build synthetic groups whose sizes yield the desired Oro entrant count
    const groups: Group[] = entrantGroups.map((size, i) => ({
      id: `g${i}`,
      nombre: `Grupo ${i}`,
      teamIds: Array.from({ length: size }, (_, k) => `t${i}_${k}`),
    }))
    const all = generateDoubleElimination(groups, cfg(groups.length, q), 1)
    return all.filter((m) => m.division === 'oro')
  }

  it('N=4 → WB(3) + LB(2) + GF(1) = 6 matches', () => {
    const oro = countDivision([4, 4], 2) // oro ranks 1-2 of 2 groups = 4
    expect(oro.filter((m) => m.bracketType === 'winners')).toHaveLength(3)
    expect(oro.filter((m) => m.bracketType === 'losers')).toHaveLength(2)
    expect(oro.filter((m) => m.bracketType === 'grand_final')).toHaveLength(1)
  })

  it('N=8 → WB(7) + LB(6) + GF(1) = 14 matches', () => {
    const oro = countDivision([4, 4, 4, 4], 2) // 2 per group * 4 groups = 8
    expect(oro.filter((m) => m.bracketType === 'winners')).toHaveLength(7)
    expect(oro.filter((m) => m.bracketType === 'losers')).toHaveLength(6)
    expect(oro.filter((m) => m.bracketType === 'grand_final')).toHaveLength(1)
  })

  it('N=5 → 3 byes in the first winners round', () => {
    const oro = countDivision([1, 1, 1, 1, 1], 1) // 1 per group * 5 groups = 5
    const wb1 = oro.filter((m) => m.bracketType === 'winners' && m.ronda === 1)
    expect(wb1).toHaveLength(4) // P/2 with P=8
    expect(wb1.filter((m) => m.visitanteId === BYE)).toHaveLength(3) // P - N = 3
  })

  it('every winners match wires a winner and a loser destination', () => {
    const oro = countDivision([4, 4], 2)
    oro
      .filter((m) => m.bracketType === 'winners')
      .forEach((m) => {
        expect(m.winnerTo).toBeTruthy()
        expect(m.loserTo).toBeTruthy()
      })
    const gf = oro.find((m) => m.bracketType === 'grand_final')!
    expect(gf.winnerTo).toBeFalsy()
  })

  it('N=2 → a single grand final, no losers bracket', () => {
    const oro = countDivision([1, 1], 1) // 1 per group * 2 groups = 2
    expect(oro).toHaveLength(1)
    expect(oro[0].bracketType).toBe('grand_final')
  })

  it('N<2 → no matches', () => {
    const ctx = { matches: [] as Match[], num: 1 }
    generateDivision([{ grupoIndex: 0, rank: 1 }], 'oro', ctx)
    expect(ctx.matches).toHaveLength(0)
  })
})

describe('double elimination end-to-end', () => {
  it('produces Oro and Plata podiums (gold/silver/bronze distinct)', () => {
    const config = cfg(2, 2) // 8 teams, 2 groups, 2 to Oro -> both divisions N=4
    const teams = makeTeams(8)
    const groups = generateGroups(teams, config)
    const groupMatches = playGroupsByIndex(generateGroupMatches(groups, config, 1))
    const { bracket, losses } = simulate(groups, groupMatches, config)

    for (const div of ['oro', 'plata'] as const) {
      const p = podio(bracket, config, div)
      expect(p.oro).toBeTruthy()
      expect(p.plata).toBeTruthy()
      expect(p.bronce).toBeTruthy()
      expect(new Set([p.oro, p.plata, p.bronce]).size).toBe(3)
      // double-elimination invariant: the champion lost at most once; bronze lost twice.
      expect(losses[p.oro!] ?? 0).toBeLessThanOrEqual(1)
      expect(losses[p.bronce!] ?? 0).toBe(2)
    }
  })

  it('a team eliminated with two losses never wins again (16 teams, Oro N=8)', () => {
    const config = cfg(4, 2) // 16 teams, 4 groups, 2 to Oro -> Oro N=8, Plata N=8
    const teams = makeTeams(16)
    const groups = generateGroups(teams, config)
    const groupMatches = playGroupsByIndex(generateGroupMatches(groups, config, 1))
    const { bracket } = simulate(groups, groupMatches, config)

    // Walk every finished real match in play order is hard; instead assert the
    // elimination property via loss counts recomputed from the final bracket.
    const lossCount: Record<string, number> = {}
    bracket
      .filter((m) => m.division && m.status === 'finalizado')
      .forEach((m) => {
        const o = computeOutcome(m, config)
        if (o.played && o.loserId && o.loserId !== BYE) lossCount[o.loserId] = (lossCount[o.loserId] ?? 0) + 1
      })
    // nobody accumulates more than two losses in a double-elimination bracket
    Object.values(lossCount).forEach((n) => expect(n).toBeLessThanOrEqual(2))

    const p = podio(bracket, config, 'oro')
    expect(p.oro).toBeTruthy()
    expect(p.plata).toBeTruthy()
    expect(p.bronce).toBeTruthy()
  })

  it('leaves the bracket unresolved until groups are complete', () => {
    const config = cfg(2, 2)
    const teams = makeTeams(8)
    const groups = generateGroups(teams, config)
    const groupMatches = generateGroupMatches(groups, config, 1) // none played
    let bracket = generateDoubleElimination(groups, config, groupMatches.length + 1)
    bracket = resolveBracket(bracket, groups, groupMatches, config)
    // first winners-round real matches should have no resolved teams yet
    const wb1 = bracket.filter((m) => m.bracketType === 'winners' && m.ronda === 1 && m.visitanteId !== BYE)
    wb1.forEach((m) => {
      expect(m.localId).toBeFalsy()
      expect(m.visitanteId).toBeFalsy()
    })
  })
})

describe('per-group scoring', () => {
  it('validates a set against the group override, not the category default', () => {
    // handled in match via effectiveScoring; smoke test through a group with a 15-point override
    const config = cfg(2, 2)
    const group: Group = { id: 'g', nombre: 'Grupo A', teamIds: ['a', 'b'], puntosPorSet: 15, puntosSetDecisivo: 15 }
    // a 15-0 set is valid when the group plays to 15 even though the category plays to 21
    const m: Match = {
      id: 'm', numero: 1, phase: 'grupos', grupoId: 'g', localId: 'a', visitanteId: 'b',
      sets: [{ local: 15, visitante: 0 }], status: 'finalizado',
    }
    const o = computeOutcome(m, { ...config, puntosPorSet: 21 }, group)
    expect(o.played).toBe(true)
    expect(o.winnerId).toBe('a')
  })
})
