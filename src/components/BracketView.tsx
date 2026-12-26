import type { BracketDivision, Category, Match, Phase } from '@/types'
import { BYE } from '@/types'
import { computeOutcome } from '@/engine/match'
import { podio } from '@/engine/doubleElim'
import { PHASE_LABEL } from '@/lib/labels'
import { IconTrophy } from './icons'

const ROUND_ORDER: Phase[] = ['dieciseisavos', 'octavos', 'cuartos', 'semifinales', 'final']

export function BracketView({ cat, onPick }: { cat: Category; onPick?: (m: Match) => void }) {
  if (cat.config.formatoFinal === 'doble_oro_plata') {
    return <DivisionsView cat={cat} onPick={onPick} />
  }
  return <SingleEliminationView cat={cat} onPick={onPick} />
}

function SingleEliminationView({ cat, onPick }: { cat: Category; onPick?: (m: Match) => void }) {
  const bracket = cat.matches.filter((m) => m.phase !== 'grupos')
  const roundsPresent = ROUND_ORDER.filter((p) => bracket.some((m) => m.phase === p))
  const thirdPlace = bracket.find((m) => m.phase === 'tercer_puesto')
  const final = bracket.find((m) => m.phase === 'final')
  const champ = final ? computeOutcome(final, cat.config).winnerId : undefined
  const champName = cat.teams.find((t) => t.id === champ)?.nombre

  if (bracket.length === 0) {
    return <div className="card text-center text-muted py-10">El cuadro se generará al crear los grupos.</div>
  }

  return (
    <div>
      {champName && (
        <div className="card mb-4 flex items-center gap-3" style={{ borderLeft: `6px solid ${cat.color}`, padding: '14px 18px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: cat.color, color: '#fff', display: 'grid', placeItems: 'center' }}>
            <IconTrophy size={24} />
          </div>
          <div>
            <div className="text-muted text-sm">Campeón</div>
            <div className="text-xl font-bold">{champName}</div>
          </div>
        </div>
      )}

      <div className="scroll-x pb-2">
        <div style={{ display: 'flex', gap: 24, minWidth: 'min-content' }}>
          {roundsPresent.map((phase) => {
            const ms = bracket
              .filter((m) => m.phase === phase)
              .sort((a, b) => (a.bracketSlot ?? '').localeCompare(b.bracketSlot ?? ''))
            return (
              <div key={phase} style={{ display: 'flex', flexDirection: 'column', minWidth: 210 }}>
                <div className="text-sm font-bold mb-2 text-muted" style={{ position: 'sticky', left: 0 }}>{PHASE_LABEL[phase]}</div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flex: 1, gap: 12 }}>
                  {ms.map((m) => (
                    <BracketCard key={m.id} cat={cat} m={m} onPick={onPick} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {thirdPlace && (
        <div className="mt-5" style={{ maxWidth: 260 }}>
          <div className="text-sm font-bold mb-2 text-muted">{PHASE_LABEL.tercer_puesto}</div>
          <BracketCard cat={cat} m={thirdPlace} onPick={onPick} />
        </div>
      )}
    </div>
  )
}

const DIVISION_META: Record<BracketDivision, { label: string; medal: string; color: string }> = {
  oro: { label: 'División Oro', medal: '🥇', color: '#d4a017' },
  plata: { label: 'División Plata', medal: '🥈', color: '#8e8e93' },
}

function DivisionsView({ cat, onPick }: { cat: Category; onPick?: (m: Match) => void }) {
  const hasBracket = cat.matches.some((m) => m.division)
  if (!hasBracket) {
    return <div className="card text-center text-muted py-10">La fase final (Oro / Plata) se generará al crear los grupos.</div>
  }
  const divisions: BracketDivision[] = ['oro', 'plata']
  return (
    <div className="flex flex-col gap-8">
      {divisions.map((div) => (
        <DivisionBlock key={div} cat={cat} division={div} onPick={onPick} />
      ))}
    </div>
  )
}

/** Hide bye / phantom matches (one or both sides is the BYE sentinel). */
function isVisible(m: Match): boolean {
  return m.localId !== BYE && m.visitanteId !== BYE
}

function DivisionBlock({ cat, division, onPick }: { cat: Category; division: BracketDivision; onPick?: (m: Match) => void }) {
  const dm = cat.matches.filter((m) => m.division === division)
  if (dm.length === 0) return null
  const meta = DIVISION_META[division]
  const wb = dm.filter((m) => m.bracketType === 'winners' && isVisible(m))
  const lb = dm.filter((m) => m.bracketType === 'losers' && isVisible(m))
  const gf = dm.find((m) => m.bracketType === 'grand_final')
  const p = podio(cat.matches, cat.config, division)
  const nameOf = (id?: string) => (id ? cat.teams.find((t) => t.id === id)?.nombre : undefined)

  const wbRounds = groupByRonda(wb)
  const lbRounds = groupByRonda(lb)

  return (
    <div className="card" style={{ borderTop: `4px solid ${meta.color}`, padding: '16px 18px' }}>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span style={{ fontSize: 22 }}>{meta.medal}</span> {meta.label}
        </h3>
        {(p.oro || p.plata || p.bronce) && (
          <div className="flex items-center gap-3 text-sm flex-wrap">
            {p.oro && <span>🥇 <b>{nameOf(p.oro)}</b></span>}
            {p.plata && <span>🥈 {nameOf(p.plata)}</span>}
            {p.bronce && <span>🥉 {nameOf(p.bronce)}</span>}
          </div>
        )}
      </div>

      {wbRounds.length > 0 && (
        <BracketColumns title="Cuadro de ganadores" rounds={wbRounds} cat={cat} onPick={onPick} />
      )}
      {lbRounds.length > 0 && (
        <BracketColumns title="Cuadro de perdedores" rounds={lbRounds} cat={cat} onPick={onPick} subtle />
      )}
      {gf && (
        <div className="mt-4" style={{ maxWidth: 260 }}>
          <div className="text-sm font-bold mb-2" style={{ color: meta.color }}>Gran final</div>
          <BracketCard cat={cat} m={gf} onPick={onPick} />
        </div>
      )}
    </div>
  )
}

function groupByRonda(matches: Match[]): Match[][] {
  const byRonda = new Map<number, Match[]>()
  matches.forEach((m) => {
    const r = m.ronda ?? 0
    if (!byRonda.has(r)) byRonda.set(r, [])
    byRonda.get(r)!.push(m)
  })
  return [...byRonda.keys()]
    .sort((a, b) => a - b)
    .map((r) => byRonda.get(r)!.sort((a, b) => (a.bracketSlot ?? '').localeCompare(b.bracketSlot ?? '')))
}

function BracketColumns({
  title,
  rounds,
  cat,
  onPick,
  subtle,
}: {
  title: string
  rounds: Match[][]
  cat: Category
  onPick?: (m: Match) => void
  subtle?: boolean
}) {
  return (
    <div className="mt-2">
      <div className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: subtle ? 'var(--text-muted)' : 'var(--color-brand-600)' }}>{title}</div>
      <div className="scroll-x pb-2">
        <div style={{ display: 'flex', gap: 20, minWidth: 'min-content' }}>
          {rounds.map((ms, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', minWidth: 196 }}>
              <div className="text-xs font-semibold mb-2 text-muted">{ms[0]?.rondaEtiqueta ?? `Ronda ${idx + 1}`}</div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flex: 1, gap: 10 }}>
                {ms.map((m) => (
                  <BracketCard key={m.id} cat={cat} m={m} onPick={onPick} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function BracketCard({ cat, m, onPick }: { cat: Category; m: Match; onPick?: (m: Match) => void }) {
  const o = computeOutcome(m, cat.config)
  const finished = m.status === 'finalizado' && o.played
  const rows: ('local' | 'visitante')[] = ['local', 'visitante']
  return (
    <button
      onClick={() => onPick?.(m)}
      className="card"
      style={{ padding: 0, overflow: 'hidden', textAlign: 'left', cursor: onPick ? 'pointer' : 'default', width: '100%' }}
    >
      {rows.map((side, i) => {
        const id = side === 'local' ? m.localId : m.visitanteId
        const isWinner = finished && o.winnerId === id
        const score = side === 'local' ? o.localSets : o.visitanteSets
        return (
          <div
            key={side}
            className="flex items-center justify-between gap-2"
            style={{
              padding: '8px 12px',
              borderTop: i === 1 ? '1px solid var(--border)' : 'none',
              background: isWinner ? `${cat.color}18` : 'transparent',
              fontWeight: isWinner ? 700 : 500,
            }}
          >
            <span className="flex flex-col min-w-0" style={{ opacity: finished && !isWinner ? 0.55 : 1 }}>
              <span className="truncate text-sm">{sideInfo(cat, m, side).name}</span>
              {sideInfo(cat, m, side).origin && (
                <span className="truncate text-muted" style={{ fontSize: 10, lineHeight: 1.2 }}>
                  {sideInfo(cat, m, side).origin}
                </span>
              )}
            </span>
            {finished && <span className="font-bold text-sm">{score}</span>}
          </div>
        )
      })}
      <div className="text-muted px-3 py-1" style={{ fontSize: 10, borderTop: '1px dashed var(--border)' }}>
        Nº{m.numero}{m.pista ? ` · ${m.pista}` : ''}{m.hora ? ` · ${m.hora}` : ''}
      </div>
    </button>
  )
}

/**
 * Nombre a mostrar y, si procede, el origen («1º Grupo A»). Cuando el equipo ya
 * está definido se muestra su nombre y, en los cruces de 1.ª ronda (con semilla),
 * también de dónde viene, para identificarlo mejor.
 */
function sideInfo(cat: Category, m: Match, side: 'local' | 'visitante'): { name: string; origin?: string } {
  const id = side === 'local' ? m.localId : m.visitanteId
  if (id === BYE) return { name: '—' }
  const seed = side === 'local' ? m.seedLocal : m.seedVisitante
  const placeholder = side === 'local' ? m.localPlaceholder : m.visitantePlaceholder
  if (id) {
    const name = cat.teams.find((t) => t.id === id)?.nombre ?? '¿?'
    const origin = seed && placeholder && placeholder !== 'Por definir' ? placeholder : undefined
    return { name, origin }
  }
  return { name: placeholder ?? 'Por definir' }
}
