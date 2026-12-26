// ---------- Domain types ----------

export type Uuid = string

export type MatchStatus = 'pendiente' | 'en_juego' | 'finalizado' | 'aplazado' | 'cancelado'

export type Phase =
  | 'grupos'
  | 'dieciseisavos'
  | 'octavos'
  | 'cuartos'
  | 'semifinales'
  | 'tercer_puesto'
  | 'final'
  | 'cuadro' // fase final de doble eliminación (divisiones Oro/Plata)

/** Sentinela de hueco (bye) en un cuadro: lado sin rival que avanza automáticamente. */
export const BYE = '__BYE__'

export type BracketDivision = 'oro' | 'plata'
export type BracketType = 'winners' | 'losers' | 'grand_final'
export type FormatoFinal = 'eliminacion_simple' | 'doble_oro_plata'
export type CriterioDivision = 'primeros_de_grupo' | 'ranking_global'

export type RegistrationStatus = 'inscrito' | 'pendiente' | 'confirmado' | 'baja'

export type TiebreakCriterion =
  | 'partidos_ganados'
  | 'diferencia_sets'
  | 'sets_favor'
  | 'diferencia_puntos'
  | 'cociente_puntos' // ratio Σ puntos a favor ÷ Σ puntos en contra (neutral ante 21 vs 15)
  | 'puntos_favor'
  | 'enfrentamiento_directo'

export interface Player {
  id: Uuid
  nombre: string
}

export interface Team {
  id: Uuid
  numero: number
  nombre: string
  jugadores: Player[]
  telefono?: string
  cabezaSerie: boolean // seed
  seedRank?: number // 1 = mejor cabeza de serie
  subcategoria?: string // p. ej. "SUB-17" / "SUB-15" dentro de la misma competición
  estadoInscripcion: RegistrationStatus
  importePagado?: number
  observaciones?: string
}

export interface SetResult {
  local: number
  visitante: number
}

export interface Match {
  id: Uuid
  numero: number
  phase: Phase
  grupoId?: Uuid // for group phase
  ronda?: number // group round-robin round, or bracket depth
  // team references. In knockout phase, may be a placeholder slot until resolved.
  localId?: Uuid
  visitanteId?: Uuid
  localPlaceholder?: string // e.g. "1º Grupo A"
  visitantePlaceholder?: string
  // seed references for first knockout round (grupoIndex + rank within group)
  seedLocal?: { grupoIndex: number; rank: number }
  seedVisitante?: { grupoIndex: number; rank: number }
  // links for bracket progression
  bracketSlot?: string // unique slot id e.g. "QF1"
  winnerTo?: string // slot id that the winner advances to
  winnerToSide?: 'local' | 'visitante'
  loserTo?: string // for third-place / losers bracket drop
  loserToSide?: 'local' | 'visitante'
  // doble eliminación (fase final Oro/Plata)
  division?: BracketDivision // 'oro' | 'plata'
  bracketType?: BracketType // 'winners' | 'losers' | 'grand_final'
  rondaEtiqueta?: string // texto para la UI, p. ej. "WB R1", "LB R2", "Gran final"
  pista?: string
  hora?: string // ISO time or HH:mm
  sets: SetResult[]
  status: MatchStatus
  observaciones?: string
}

export interface Group {
  id: Uuid
  nombre: string // "Grupo A"
  teamIds: Uuid[]
  // Override opcional de puntuación por grupo (p. ej. grupos de 4 a 21 y de 5 a 15).
  // Si no se define, se usa la puntuación de la categoría (CompetitionConfig).
  alMejorDeTres?: boolean
  puntosPorSet?: number
  puntosSetDecisivo?: number
  diferenciaDosPuntos?: boolean
  resultadoLibre?: boolean
}

/** Parámetros de puntuación efectivos (categoría o grupo). */
export interface ScoringOverride {
  alMejorDeTres?: boolean
  puntosPorSet?: number
  puntosSetDecisivo?: number
  diferenciaDosPuntos?: boolean
  // Marcador libre: no se exige llegar a puntosPorSet; gana quien tenga más puntos.
  // Se mantiene la validación de diferencia de 2 y de no empate.
  resultadoLibre?: boolean
}

export interface CompetitionConfig {
  numEquipos: 8 | 16 | 32
  numGrupos: number
  equiposPorGrupo: number
  jugadoresPorEquipo: number // p. ej. 2 en 2x2, 5/6 en otras modalidades
  subcategorias: string[] // etiquetas opcionales de subcategoría (SUB-17, SUB-15…)
  clasificadosPorGrupo: number
  mejoresTerceros: boolean
  numMejoresTerceros: number
  alMejorDeTres: boolean // true = best of 3 sets, false = single set
  puntosPorSet: number
  puntosSetDecisivo: number
  diferenciaDosPuntos: boolean
  // Marcador libre: no se exige llegar a puntosPorSet (se admite cualquier marcador,
  // gana quien tenga más puntos). Útil cuando los grupos juegan a tope distinto (21/15).
  resultadoLibre?: boolean
  tercerPuesto: boolean
  sorteoAutomatico: boolean
  usarCabezasSerie: boolean
  evitarMismoGrupoEnCruces: boolean
  tiebreakOrder: TiebreakCriterion[]
  // Fase final: eliminación simple (por defecto) o doble eliminación con divisiones Oro/Plata.
  formatoFinal: FormatoFinal
  // Criterio de reparto Oro/Plata (solo doble_oro_plata). Por defecto, los
  // `clasificadosPorGrupo` primeros de cada grupo van a Oro; el resto a Plata.
  criterioDivision: CriterioDivision
}

export interface Category {
  id: Uuid
  nombre: string
  color: string
  config: CompetitionConfig
  teams: Team[]
  groups: Group[]
  matches: Match[]
  // manual tiebreak decisions: teamId -> rank override within group
  manualTiebreaks: Record<string, number>
}

export interface ScheduleConfig {
  horaInicio: string // "09:00"
  duracionPartidoMin: number
  descansoEntrePartidosMin: number
  numPistas: number
  nombresPistas: string[]
  descansoMinimoEquipoMin: number
}

export interface Tournament {
  id: Uuid
  nombre: string
  lugar?: string
  fecha?: string
  categories: Category[]
  schedule: ScheduleConfig
  createdAt: number
  updatedAt: number
}

// ---------- Computed types ----------

export interface StandingRow {
  teamId: Uuid
  posicion: number
  jugados: number
  ganados: number
  perdidos: number
  setsFavor: number
  setsContra: number
  difSets: number
  puntosFavor: number
  puntosContra: number
  difPuntos: number
  cociente: number // Σ puntos a favor ÷ Σ puntos en contra (0 si no ha jugado)
  puntosClasificacion: number // 2 win / 0 loss (volley-style optional)
  empateSinResolver: boolean
}
