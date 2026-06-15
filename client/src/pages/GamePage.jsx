import { useState, useEffect } from 'react'
import { UserButton } from '@clerk/clerk-react'
import Board       from '../components/Board'
import LeftPanel   from '../components/LeftPanel'
import CoachPanel  from '../components/CoachPanel'
import { useGame } from '../hooks/useGame'

const BG = '#F2EAD0'
const BORDER = '1px solid rgba(120, 80, 30, 0.18)'

/* ── Board size ──────────────────────────────────────────────── */
function useBoardSize() {
  const compute = () => {
    // header(52) + gold-line(1) + action-bar(60) + white-bar(34) + gaps(~20) ≈ 167
    const fromH = window.innerHeight - 167
    // left(296) + right(340) + center-pad(28) + evalbar+gap(22) = 686
    const fromW = window.innerWidth  - 686
    // Cap at 740 to reduce board-to-whitespace ratio in the centre column
    return Math.round(Math.min(Math.max(fromH, 360), Math.max(fromW, 360), 740))
  }
  const [size, setSize] = useState(compute)
  useEffect(() => {
    const fn = () => setSize(compute())
    window.addEventListener('resize', fn)
    return () => window.removeEventListener('resize', fn)
  }, [])
  return size
}


export default function GamePage() {
  const boardSize = useBoardSize()

  const {
    position, moveHistory, captured,
    status, statusType, gameResult, coach, coachLoading,
    concept, difficulty, lastMove, gameOver,
    hint, hintLoading, fetchHint,
    onDrop, undoMove, newGame, setDifficulty, legalMoves,
  } = useGame()

  const isAITurn = statusType === 'thinking'

  return (
    <div
      className="h-screen w-screen overflow-hidden flex flex-col"
      style={{ background: BG }}
    >

      {/* ── Gold shimmer line ─────────────────────────────── */}
      <div
        className="flex-shrink-0"
        style={{
          height: 1,
          background: 'linear-gradient(90deg, transparent 0%, rgba(212,175,55,0.50) 25%, rgba(212,175,55,0.90) 50%, rgba(212,175,55,0.50) 75%, transparent 100%)',
          animation: 'gold-line-glow 3s ease-in-out infinite',
        }}
      />

      {/* ── Header ───────────────────────────────────────── */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-6"
        style={{
          height: 52,
          background: BG,
          borderBottom: BORDER,
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div
            className="flex-shrink-0 rounded-xl flex items-center justify-center select-none"
            style={{
              width: 34, height: 34,
              background: 'rgba(120,80,30,0.10)',
              border: '1px solid rgba(120,80,30,0.22)',
              fontSize: 18,
            }}
          >♟</div>
          <div className="leading-none">
            <p className="font-serif font-semibold" style={{ fontSize: 17, color: 'var(--gold)', letterSpacing: '0.04em' }}>Chess Tutor</p>
            <p style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2, letterSpacing: '0.03em' }}>AI-powered coaching</p>
          </div>
          <span
            className="font-semibold rounded-full uppercase"
            style={{
              fontSize: 8.5, padding: '2px 8px',
              background: 'rgba(120,80,30,0.08)', color: 'var(--gold)',
              border: '1px solid rgba(120,80,30,0.20)', letterSpacing: '0.14em',
            }}
          >Beta</span>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </header>

      {/* ── Three columns ─────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* LEFT panel */}
        <aside
          className="flex-shrink-0 flex flex-col overflow-y-auto"
          style={{
            width: 296,
            background: BG,
            borderRight: BORDER,
          }}
        >
          <LeftPanel
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            captured={captured}
            moveHistory={moveHistory}
          />
        </aside>

        {/* CENTER — board */}
        <main
          className="flex-1 flex items-center justify-center overflow-hidden"
          style={{ padding: '14px 14px' }}
        >
          <div className="flex flex-col items-center gap-3">

            {/* "You play as White" bar */}
            <div
              className="flex items-center gap-2 px-4 py-1.5 rounded-full"
              style={{
                background: 'rgba(120,80,30,0.07)',
                border: '1px solid rgba(120,80,30,0.16)',
              }}
            >
              <span style={{ fontSize: 13, color: 'var(--gold)' }}>♔</span>
              <span
                className="font-serif"
                style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}
              >
                You play as White
              </span>
            </div>

            <div className="flex items-center gap-3">
              <EvalBar boardSize={boardSize} />

              {/* Board frame */}
              <div
                style={{
                  border: '4px solid var(--board-border)',
                  borderRadius: 4,
                  boxShadow: 'var(--board-shadow)',
                  lineHeight: 0,
                }}
              >
                <Board
                  boardSize={boardSize}
                  position={position}
                  onDrop={onDrop}
                  lastMove={lastMove}
                  hintMove={hint}
                  legalMoves={legalMoves}
                  gameOver={gameOver}
                  isAITurn={isAITurn}
                />
              </div>
            </div>

          </div>
        </main>

        {/* RIGHT panel */}
        <aside
          className="flex-shrink-0 flex flex-col overflow-y-auto"
          style={{
            width: 340,
            background: BG,
            borderLeft: BORDER,
          }}
        >
          <CoachPanel
            statusType={statusType}
            coach={coach}
            coachLoading={coachLoading}
            hint={hint}
            hintLoading={hintLoading}
            onGetHint={fetchHint}
            concept={concept}
            gameOver={gameOver}
          />
        </aside>
      </div>

      {/* ── Action bar ───────────────────────────────────── */}
      <div
        className="flex-shrink-0 flex items-center px-6 gap-4"
        style={{
          height: 60,
          background: BG,
          borderTop: BORDER,
        }}
      >
        {/* Status pill — left */}
        <StatusPill status={status} statusType={statusType} />

        {/* Buttons — centre/right */}
        <div className="flex-1 flex items-center justify-end gap-3">
          <button
            onClick={newGame}
            className="font-serif font-semibold tracking-wide transition-all duration-150 hover:brightness-105 active:scale-95"
            style={{
              padding: '9px 32px', borderRadius: 12, fontSize: 14,
              background: 'linear-gradient(135deg, #EDCC5B 0%, #D4AF37 55%, #8C6F1A 100%)',
              color: '#1a0e00', border: 'none', cursor: 'pointer',
              letterSpacing: '0.05em',
              boxShadow: '0 2px 14px rgba(180,140,30,0.30), 0 0 0 1px rgba(180,140,30,0.20)',
            }}
          >New Game</button>

          <button
            onClick={undoMove}
            disabled={gameOver || moveHistory.length < 2}
            className="font-serif font-semibold transition-all duration-150 hover:brightness-90 active:scale-95 disabled:opacity-25 disabled:cursor-not-allowed"
            style={{
              padding: '9px 24px', borderRadius: 12, fontSize: 14,
              background: 'rgba(120,80,30,0.07)', color: 'var(--text-secondary)',
              border: '1px solid rgba(120,80,30,0.18)', cursor: 'pointer',
              letterSpacing: '0.03em',
            }}
          >Undo</button>
        </div>
      </div>

      {/* ── Game Over Modal ───────────────────────────────── */}
      <GameOverModal gameResult={gameResult} gameOver={gameOver} newGame={newGame} />

    </div>
  )
}

/* ── Game Over Modal ─────────────────────────────────────────── */
function GameOverModal({ gameResult, gameOver, newGame }) {
  if (!gameOver || !gameResult) return null

  const isWin  = gameResult === 'win'
  const isDraw = gameResult === 'draw'

  const title    = isWin ? 'Victory!' : isDraw ? 'Draw' : 'Defeated'
  const accent   = isWin ? 'var(--gold)' : isDraw ? 'rgba(100,160,220,0.9)' : '#ef4444'
  const glow     = isWin ? 'rgba(212,175,55,0.20)' : isDraw ? 'rgba(80,120,200,0.14)' : 'rgba(239,68,68,0.14)'
  const border   = isWin ? 'rgba(212,175,55,0.30)' : isDraw ? 'rgba(80,120,200,0.24)' : 'rgba(239,68,68,0.26)'
  const icon     = isWin ? '♔' : isDraw ? '⚖' : '♚'
  const message  = isWin
    ? 'Excellent play! Every game sharpens your chess vision.'
    : isDraw
    ? 'A well-fought game. Review your moves for improvements.'
    : 'The AI won this time — study the endgame and come back stronger.'

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{
        zIndex: 100,
        background: 'rgba(2, 1, 10, 0.82)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        animation: 'fade-up 0.22s ease both',
      }}
    >
      <div
        className="flex flex-col items-center text-center"
        style={{
          padding: '52px 56px',
          borderRadius: 22,
          background: 'linear-gradient(145deg, rgba(16,10,38,0.97), rgba(8,5,20,0.99))',
          border: `1px solid ${border}`,
          boxShadow: `0 0 90px ${glow}, 0 0 0 1px ${border}, 0 40px 120px rgba(0,0,0,0.90)`,
          minWidth: 340,
          animation: 'float-in 0.30s cubic-bezier(0.22,1,0.36,1) both',
        }}
      >
        {/* Icon badge */}
        <div
          style={{
            width: 88, height: 88, borderRadius: 22, marginBottom: 24,
            background: `linear-gradient(145deg, ${glow}, rgba(0,0,0,0.4))`,
            border: `1px solid ${border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 44,
            boxShadow: `0 0 40px ${glow}, inset 0 1px 0 rgba(255,255,255,0.08)`,
          }}
        >{icon}</div>

        <h2 className="font-extrabold" style={{ fontSize: 38, color: accent, marginBottom: 10, lineHeight: 1 }}>
          {title}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 36, lineHeight: 1.65, maxWidth: 270 }}>
          {message}
        </p>

        {/* Gradient divider */}
        <div style={{
          width: '100%', height: 1, marginBottom: 30,
          background: `linear-gradient(90deg, transparent, ${border}, transparent)`,
        }} />

        <button
          onClick={newGame}
          className="font-bold tracking-wide transition-all duration-150 hover:brightness-110 active:scale-95"
          style={{
            padding: '13px 44px', borderRadius: 12, fontSize: 14,
            background: 'linear-gradient(135deg, #EDCC5B 0%, #D4AF37 55%, #8C6F1A 100%)',
            color: '#0a0c16', border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 24px rgba(212,175,55,0.40)',
          }}
        >✦ Play Again</button>
      </div>
    </div>
  )
}


/* ── Evaluation bar ──────────────────────────────────────────── */
function EvalBar({ boardSize }) {
  return (
    <div
      className="flex-shrink-0 rounded overflow-hidden"
      style={{
        width: 10, height: boardSize,
        border: '1px solid rgba(120,80,30,0.18)',
        display: 'flex', flexDirection: 'column',
      }}
      title="Evaluation — coming soon"
    >
      <div style={{ flex: 1, background: 'linear-gradient(180deg, #e0d6c4, #bfb49c)' }} />
      <div style={{ flex: 1, background: 'linear-gradient(180deg, #282828, #0e0e0e)' }} />
    </div>
  )
}

/* ── Status pill ─────────────────────────────────────────────── */
function StatusPill({ status, statusType }) {
  const isThinking = statusType === 'thinking'
  const isGameOver = statusType === 'gameover'
  const color = isGameOver ? 'var(--gold)' : isThinking ? 'var(--status-thinking)' : 'var(--status-good)'
  const bg    = isGameOver ? 'rgba(154,110,16,0.10)' : isThinking ? 'rgba(176,90,8,0.08)' : 'rgba(26,122,60,0.08)'

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 rounded-xl flex-shrink-0"
      style={{ background: bg, border: `1px solid ${color}40` }}
    >
      <span
        className="inline-block rounded-full"
        style={{
          width: 6, height: 6, flexShrink: 0,
          background: color,
          boxShadow: `0 0 6px ${color}`,
          animation: isThinking ? 'pulse-dot 1.1s ease-in-out infinite' : 'none',
        }}
      />
      <span className="font-semibold" style={{ fontSize: 12, color, whiteSpace: 'nowrap', letterSpacing: '0.01em' }}>{status}</span>
    </div>
  )
}
