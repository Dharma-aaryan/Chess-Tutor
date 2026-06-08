import { UserButton } from '@clerk/clerk-react'
import Board from '../components/Board'
import TeacherPanel from '../components/TeacherPanel'
import ThemeToggle from '../components/ThemeToggle'
import { useGame } from '../hooks/useGame'

const BOARD_SIZE = 480   // keep in sync with Board.jsx

export default function GamePage() {
  const {
    position, moveHistory, captured,
    status, statusType, coach, coachLoading, tip,
    difficulty, lastMove, gameOver,
    onDrop, undoMove, newGame, setDifficulty, legalMoves,
  } = useGame()

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--bg-app)' }}>

      {/* ── Header ── */}
      <header
        className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl">♟</span>
          <span className="font-bold text-lg" style={{ color: '#e94560' }}>Chess Tutor</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </header>

      {/* ── Main layout ── */}
      <main
        className="flex flex-1 gap-8 p-6 overflow-auto items-start justify-center"
        style={{ color: 'var(--text-primary)' }}
      >
        {/* Board column */}
        <div className="flex flex-col items-center flex-shrink-0">
          <div className="flex items-start gap-1">

            {/* Rank labels */}
            <div
              className="flex flex-col justify-around text-xs font-semibold select-none"
              style={{ height: BOARD_SIZE, color: 'var(--text-muted)', paddingRight: 4 }}
            >
              {'87654321'.split('').map(r => <span key={r}>{r}</span>)}
            </div>

            {/* Board + file labels */}
            <div className="flex flex-col" style={{ gap: 4 }}>
              <Board
                position={position}
                onDrop={onDrop}
                lastMove={lastMove}
                legalMoves={legalMoves}
                gameOver={gameOver}
              />
              <div
                className="flex justify-around text-xs font-semibold select-none"
                style={{ width: BOARD_SIZE, color: 'var(--text-muted)' }}
              >
                {'abcdefgh'.split('').map(f => <span key={f}>{f}</span>)}
              </div>
            </div>
          </div>
        </div>

        {/* Teacher panel */}
        <TeacherPanel
          status={status}
          statusType={statusType}
          coach={coach}
          coachLoading={coachLoading}
          tip={tip}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          moveHistory={moveHistory}
          captured={captured}
          onNewGame={newGame}
          onUndo={undoMove}
          gameOver={gameOver}
        />
      </main>
    </div>
  )
}
