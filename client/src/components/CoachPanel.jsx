/* ──────────────────────────────────────────────────────────────
   Coach Panel — unified right column inside the surface
   One coherent experience: coach feedback → best move → concept
────────────────────────────────────────────────────────────── */

export default function CoachPanel({
  statusType,
  coach, coachLoading,
  hint, hintLoading, onGetHint,
  concept, gameOver,
}) {
  const isThinking = statusType === 'thinking'
  const isGameOver = statusType === 'gameover'

  const statusColor = isGameOver  ? 'var(--gold)'
                    : isThinking  ? 'var(--status-thinking)'
                    : 'var(--status-good)'

  return (
    <div className="flex flex-col h-full" style={{ overflowY: 'auto' }}>

      {/* ── AI header ───────────────────────────────── */}
      <div
        className="flex items-center gap-3.5 px-5 py-4"
        style={{ borderBottom: '1px solid var(--divider)' }}
      >
        {/* Avatar — light warm crown badge */}
        <div
          className="flex-shrink-0 flex items-center justify-center rounded-xl"
          style={{
            width: 40,
            height: 40,
            background: 'rgba(120,80,30,0.10)',
            border: '1px solid rgba(120,80,30,0.22)',
            fontSize: 20,
          }}
        >
          ♔
        </div>

        <div style={{ flex: 1, lineHeight: 1.25 }}>
          <p
            className="font-serif font-semibold"
            style={{ fontSize: 16, color: 'var(--gold)', letterSpacing: '0.04em' }}
          >
            AI
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.02em', marginTop: 1 }}>
            Personal Chess Coach
          </p>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-1.5">
          <span
            style={{
              display: 'inline-block',
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: statusColor,
              boxShadow: `0 0 6px ${statusColor}`,
              animation: isThinking ? 'pulse-dot 1.1s ease-in-out infinite' : 'none',
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: 11, color: statusColor, fontWeight: 600, letterSpacing: '0.02em' }}>
            {isGameOver ? 'Game Over' : isThinking ? 'Thinking…' : 'Ready'}
          </span>
        </div>
      </div>

      {/* ── Coach feedback ──────────────────────────── */}
      <div className="px-5 py-5" style={{ borderBottom: '1px solid var(--divider)' }}>
        <p className="section-label" style={{ marginBottom: 12 }}>Coach Says</p>
        {coachLoading ? (
          <div className="flex flex-col gap-2">
            <div className="shimmer" style={{ height: 12, borderRadius: 8, width: '100%' }} />
            <div className="shimmer" style={{ height: 12, borderRadius: 8, width: '88%' }} />
            <div className="shimmer" style={{ height: 12, borderRadius: 8, width: '72%' }} />
          </div>
        ) : (
          <p
            className="animate-float-in"
            style={{
              fontSize: 13.5,
              lineHeight: 1.7,
              color: 'var(--text-primary)',
              minHeight: 60,
            }}
          >
            {coach}
          </p>
        )}

      </div>

      {/* ── Recommended move ────────────────────────── */}
      <div className="px-5 py-5" style={{ borderBottom: '1px solid var(--divider)' }}>
        <p className="section-label" style={{ marginBottom: 12 }}>Recommended Move</p>
        {hintLoading ? (
          <div className="flex flex-col gap-2">
            <div className="flex gap-3 items-center mb-1">
              <div className="shimmer" style={{ height: 34, width: 56, borderRadius: 10 }} />
              <div className="shimmer" style={{ height: 11, width: 80, borderRadius: 8 }} />
            </div>
            <div className="shimmer" style={{ height: 11, borderRadius: 8, width: '100%' }} />
            <div className="shimmer" style={{ height: 11, borderRadius: 8, width: '70%' }} />
          </div>
        ) : hint ? (
          <div className="animate-float-in">
            {/* Move badge */}
            <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
              <span
                className="font-mono font-bold"
                style={{
                  fontSize: 16,
                  padding: '6px 14px',
                  borderRadius: 10,
                  background: 'rgba(56,189,248,0.10)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56,189,248,0.22)',
                  letterSpacing: '0.06em',
                  flexShrink: 0,
                }}
              >
                {hint.san}
              </span>
              <div style={{ lineHeight: 1.4 }}>
                <p style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{hint.piece}</p>
                <p className="font-mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {hint.from} → {hint.to}
                </p>
              </div>
            </div>

            {/* Why bullets */}
            <p className="section-label" style={{ fontSize: 10, marginBottom: 8 }}>Why?</p>
            {hint.explanation
              .split(/(?<=[.!?])\s+/)
              .filter(s => s.trim().length > 4)
              .slice(0, 2)
              .map((sentence, i) => (
                <div key={i} className="flex gap-2 items-start" style={{ marginBottom: 7 }}>
                  <span style={{ color: 'var(--gold)', fontSize: 10, marginTop: 3, flexShrink: 0 }}>▸</span>
                  <p style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text-secondary)', margin: 0 }}>
                    {sentence.trim()}
                  </p>
                </div>
              ))}
          </div>
        ) : (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic', minHeight: 40 }}>
            {gameOver ? 'Game over.' : 'Auto-shows after the AI plays.'}
          </p>
        )}

        {!gameOver && (
          <button
            onClick={onGetHint}
            disabled={hintLoading}
            className="w-full font-semibold transition-all duration-150 hover:brightness-90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              marginTop: 14,
              padding: '8px 14px',
              borderRadius: 10,
              fontSize: 12.5,
              letterSpacing: '0.02em',
              background: 'var(--btn-ghost-bg)',
              color: 'var(--btn-ghost-text)',
              border: '1px solid var(--btn-ghost-border)',
              cursor: hintLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            {hintLoading ? (
              <>
                <span className="animate-spin-s" style={{
                  display: 'inline-block',
                  width: 11,
                  height: 11,
                  border: '2px solid currentColor',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                }} />
                Calculating…
              </>
            ) : 'Get Hint'}
          </button>
        )}
      </div>

      {/* ── Chess concept ───────────────────────────── */}
      <div className="px-5 py-5 flex-1">
        <p className="section-label" style={{ marginBottom: 12 }}>Current Concept</p>
        {concept ? (
          <>
            <p
              className="font-serif"
              style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, lineHeight: 1.3 }}
            >
              {concept.title}
            </p>
            <p style={{ fontSize: 12.5, lineHeight: 1.7, color: 'var(--text-secondary)', marginBottom: 12 }}>
              {concept.text}
            </p>
            {/* Mastery placeholder */}
            <div>
              <div className="flex justify-between items-center" style={{ marginBottom: 5 }}>
                <span className="section-label" style={{ fontSize: 10 }}>Mastery</span>
                <span className="font-mono" style={{ fontSize: 10, color: 'var(--gold-dim)', fontWeight: 700 }}>
                  70%
                </span>
              </div>
              <div style={{ height: 3, borderRadius: 999, background: 'rgba(120,80,30,0.12)', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: '70%',
                  background: 'linear-gradient(90deg, var(--gold-dim), var(--gold))',
                  borderRadius: 999,
                }} />
              </div>
            </div>
          </>
        ) : null}
      </div>

    </div>
  )
}
