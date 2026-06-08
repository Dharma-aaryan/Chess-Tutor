const PIECE_SYMBOL = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' }
const PIECE_SYMBOL_B = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' }

const DIFFICULTY_LABELS = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' }

export default function TeacherPanel({
  status, statusType, coach, coachLoading, tip,
  difficulty, setDifficulty,
  moveHistory, captured,
  onNewGame, onUndo, gameOver,
}) {
  return (
    <aside className="flex flex-col gap-3 w-full max-w-sm min-w-[260px]">

      {/* Header */}
      <h2 className="text-xl font-bold" style={{ color: '#e94560', fontFamily: 'inherit' }}>Chess Tutor 🎓</h2>

      {/* Status */}
      <Card title="Game Status">
        <p className={`font-semibold text-sm ${
          statusType === 'gameover'  ? 'text-red-400' :
          statusType === 'thinking'  ? 'italic' :
          'text-green-400'
        }`}
        style={statusType === 'thinking' ? { color: 'var(--text-muted)' } : {}}
      >{status}</p>
      </Card>

      {/* Difficulty */}
      <Card title="Difficulty">
        <div className="flex gap-2">
          {[1, 2, 3].map(lv => (
            <button
              key={lv}
              onClick={() => setDifficulty(lv)}
              className={`flex-1 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                difficulty === lv
                  ? 'border-brand text-white'
                  : 'border-white/20 text-white/60 hover:text-white hover:border-white/40'
              }`}
              style={difficulty === lv ? { background: '#e94560', borderColor: '#e94560' } : {}}
            >
              {DIFFICULTY_LABELS[lv]}
            </button>
          ))}
        </div>
      </Card>

      {/* Coach */}
      <Card title="💡 Coach Says">
        <p className={`text-sm leading-relaxed ${coachLoading ? 'italic' : ''}`}
         style={{ color: coachLoading ? 'var(--text-muted)' : 'var(--text-primary)', opacity: coachLoading ? 0.7 : 1 }}>
          {coachLoading ? 'Analysing…' : coach}
        </p>
      </Card>

      {/* Chess Concept */}
      <Card title="📚 Chess Concept">
        <p className="text-xs leading-relaxed italic" style={{ color: 'var(--text-muted)' }}>{tip}</p>
      </Card>

      {/* Captured Pieces */}
      <Card title="🏴 Captured Pieces">
        <CapturedPieces captured={captured} />
      </Card>

      {/* Move History */}
      <Card title="📋 Move History">
        <MoveHistory moves={moveHistory} />
      </Card>

      {/* Buttons */}
      <div className="flex gap-2 mt-1">
        <button
          onClick={onNewGame}
          className="flex-1 py-2 rounded-lg text-sm font-bold text-white transition-all hover:-translate-y-0.5"
          style={{ background: '#e94560' }}
        >
          New Game
        </button>
        <button
          onClick={onUndo}
          disabled={gameOver || moveHistory.length < 2}
          className="flex-1 py-2 rounded-lg text-sm font-bold text-white border border-white/20 hover:border-white/40 transition-all hover:-translate-y-0.5 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ background: 'rgba(255,255,255,0.08)' }}
        >
          ↩ Undo
        </button>
      </div>
    </aside>
  )
}

function Card({ title, children }) {
  return (
    <div
      className="rounded-xl p-3"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#e94560' }}>{title}</p>
      {children}
    </div>
  )
}

function CapturedPieces({ captured }) {
  const sortVal = p => ({ q: 5, r: 4, b: 3, n: 2, p: 1 }[p] ?? 0)
  const byBlack = [...captured.w].sort((a, b) => sortVal(b) - sortVal(a))  // white pieces captured by black
  const byWhite = [...captured.b].sort((a, b) => sortVal(b) - sortVal(a))  // black pieces captured by white
  if (!byBlack.length && !byWhite.length) return <p className="text-xs text-gray-500 italic">No captures yet</p>
  return (
    <div className="flex flex-wrap gap-1 text-lg leading-none">
      {byBlack.map((p, i) => <span key={'w'+i}>{PIECE_SYMBOL[p]}</span>)}
      {byBlack.length > 0 && byWhite.length > 0 && <span className="text-gray-600 mx-1">│</span>}
      {byWhite.map((p, i) => <span key={'b'+i}>{PIECE_SYMBOL_B[p]}</span>)}
    </div>
  )
}

function MoveHistory({ moves }) {
  if (!moves.length) return <p className="text-xs text-gray-500 italic">No moves yet</p>
  const pairs = []
  for (let i = 0; i < moves.length; i += 2) pairs.push([moves[i], moves[i + 1]])
  return (
    <div className="font-mono text-xs max-h-36 overflow-y-auto grid grid-cols-[28px_1fr_1fr] gap-y-0.5">
      {pairs.map(([w, b], i) => (
        <>
          <span key={`n${i}`} className="text-gray-600">{i + 1}.</span>
          <span key={`w${i}`} className="text-yellow-100">{w?.san}</span>
          <span key={`b${i}`} className="text-gray-400">{b?.san ?? ''}</span>
        </>
      ))}
    </div>
  )
}
