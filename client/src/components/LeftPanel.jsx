/* ──────────────────────────────────────────────────────────────
   Left Panel — lives INSIDE the unified surface, not a card
   Sections: Difficulty · Captures · Move History
────────────────────────────────────────────────────────────── */

const DIFFICULTIES = [
  { level: 1, symbol: '♙', label: 'Apprentice',  elo: 800  },
  { level: 2, symbol: '♘', label: 'Knight',      elo: 1150 },
  { level: 3, symbol: '♖', label: 'Master',      elo: 1550 },
  { level: 4, symbol: '♔', label: 'Grandmaster', elo: 2000 },
]

const PIECE_W = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' }
const PIECE_B = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' }

export default function LeftPanel({ difficulty, setDifficulty, captured, moveHistory }) {
  return (
    <div className="flex flex-col h-full">

      {/* ── Difficulty ─────────────────────────────── */}
      <Section label="Difficulty">
        <div className="flex flex-col gap-1">
          {DIFFICULTIES.map(d => {
            const active = difficulty === d.level
            return (
              <button
                key={d.level}
                onClick={() => setDifficulty(d.level)}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl font-semibold transition-all duration-150 text-left select-none"
                style={active ? {
                  background: 'linear-gradient(90deg, rgba(154,110,16,0.12) 0%, transparent 100%)',
                  color: 'var(--gold)',
                  borderLeft: '2px solid var(--gold)',
                } : {
                  color: 'var(--text-muted)',
                  borderLeft: '2px solid transparent',
                }}
              >
                <span style={{
                  fontSize: 14,
                  width: 20,
                  textAlign: 'center',
                  color: active ? 'var(--gold)' : 'var(--text-muted)',
                  flexShrink: 0,
                }}>
                  {d.symbol}
                </span>
                <span className="flex-1" style={{ fontSize: 13, letterSpacing: '0.01em' }}>{d.label}</span>
                {active && (
                  <span className="font-mono" style={{
                    fontSize: 11,
                    color: 'var(--gold-dim)',
                    fontWeight: 700,
                  }}>
                    {d.elo}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </Section>

      <div className="panel-divider" />

      {/* ── Captures ───────────────────────────────── */}
      <Section label="Captured Pieces">
        <CaptureRow label="You took" pieces={captured.w} symbols={PIECE_W} />
        <div style={{ height: 8 }} />
        <CaptureRow label="AI took" pieces={captured.b} symbols={PIECE_B} />
      </Section>

      <div className="panel-divider" />

      {/* ── Move History ───────────────────────────── */}
      <Section label="Move History" className="flex-1 min-h-0">
        <MoveHistory moves={moveHistory} />
      </Section>

    </div>
  )
}

/* ── Section wrapper ─────────────────────────────────────────── */
function Section({ label, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-2.5 px-4 py-4 ${className}`}>
      <p className="section-label">{label}</p>
      <div className="flex-1 min-h-0">{children}</div>
    </div>
  )
}

/* ── Capture row ─────────────────────────────────────────────── */
function CaptureRow({ label, pieces, symbols }) {
  const sortVal = p => ({ q: 5, r: 4, b: 3, n: 2, p: 1 }[p] ?? 0)
  const sorted = [...pieces].sort((a, b) => sortVal(b) - sortVal(a))
  return (
    <div>
      <p style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: 4 }}>
        {label}
      </p>
      {sorted.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, fontSize: 17, lineHeight: 1 }}>
          {sorted.map((p, i) => (
            <span key={i} title={p} style={{ color: 'var(--text-secondary)' }}>
              {symbols[p]}
            </span>
          ))}
        </div>
      ) : (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>—</p>
      )}
    </div>
  )
}

/* ── Move History ────────────────────────────────────────────── */
function MoveHistory({ moves }) {
  if (!moves.length) {
    return (
      <p style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>
        No moves yet
      </p>
    )
  }

  const pairs = []
  for (let i = 0; i < moves.length; i += 2) pairs.push([moves[i], moves[i + 1]])

  return (
    <div
      style={{ overflowY: 'auto', flex: 1 }}
      className="font-mono"
    >
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
        <tbody>
          {pairs.map(([w, b], i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? 'rgba(120,80,30,0.04)' : 'transparent' }}>
              <td style={{ padding: '4px 6px 4px 2px', color: 'var(--text-muted)', width: 24, userSelect: 'none', fontVariantNumeric: 'tabular-nums' }}>
                {i + 1}.
              </td>
              <td
                style={{ padding: '4px 5px', color: 'var(--text-primary)', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.01em' }}
                title="White's move"
              >
                {w?.san}
              </td>
              <td
                style={{ padding: '4px 5px', color: 'var(--text-secondary)', cursor: 'pointer' }}
                title="Black's move"
              >
                {b?.san ?? <span style={{ color: 'var(--text-muted)' }}>—</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
