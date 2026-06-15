import { useState, useCallback, useRef } from 'react'
import { Chess } from 'chess.js'

const PIECE_NAMES = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }

// Difficulty → server depth mapping (4 UI levels → 3 engine depths)
const DIFFICULTY_DEPTH = { 1: 1, 2: 2, 3: 3, 4: 3 }

const CONCEPTS = [
  { title: 'Center Control', text: 'Control the center — e4, d4, e5, d5 are the most important squares. Pieces in the center have more options and power.' },
  { title: 'Piece Development', text: 'Develop your pieces early! Move knights and bishops out before launching attacks. Undeveloped pieces are sleeping soldiers.' },
  { title: 'King Safety', text: 'Castle early to protect your king and connect your rooks. An exposed king in the center is a liability throughout the game.' },
  { title: 'Tempo & Efficiency', text: "Don't move the same piece twice in the opening unless forced. Each move should develop a new piece or improve your position." },
  { title: 'Tactics: Fork', text: 'A fork attacks two enemy pieces at once with a single move — very powerful! Knights are the best forking pieces.' },
  { title: 'Tactics: Pin', text: 'A pin stops a piece from moving because it would expose something more valuable behind it. Bishops and rooks excel at pinning.' },
  { title: 'Rook Activity', text: 'Rooks belong on open files — columns with no pawns blocking them. Double your rooks on open files for maximum power.' },
  { title: 'Bishop Power', text: 'Bishops are long-range — keep diagonals open so they can be active. A bad bishop locked behind its own pawns is nearly useless.' },
  { title: 'Move Safety', text: 'Before each move, ask: can my opponent capture my piece after I move it? This single habit prevents most beginner mistakes.' },
  { title: 'Passed Pawns', text: 'A passed pawn (no enemy pawns blocking its path) is a major asset — push it toward promotion! Passed pawns decide endgames.' },
  { title: 'Endgame King', text: 'In the endgame, your king becomes a fighting piece — activate it! A centralized king often decides who wins.' },
  { title: 'Knight Placement', text: 'Knights are most powerful in the center and weakest on the edges. A knight on the rim is dim — keep it near the action.' },
  { title: 'Opponent Awareness', text: "Always think about your opponent's plans, not just your own. Ask yourself: what is their best move before deciding yours?" },
  { title: 'Material Trades', text: 'When ahead in material, swap pieces to simplify the game. Reducing complexity makes your advantage easier to convert.' },
  { title: 'Pawn Structure', text: 'Doubled pawns (two pawns on the same file) are usually a weakness. Avoid them unless you get strong compensation in activity.' },
]

function randomConcept() {
  return CONCEPTS[Math.floor(Math.random() * CONCEPTS.length)]
}

async function apiFetch(url, body) {
  const res = await fetch(url, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export function useGame() {
  const gameRef = useRef(new Chess())

  const [position,     setPosition]    = useState(gameRef.current.fen())
  const [moveHistory,  setMoveHistory] = useState([])
  const [captured,     setCaptured]    = useState({ w: [], b: [] })
  const [status,       setStatus]      = useState('Your turn — you play White!')
  const [statusType,   setStatusType]  = useState('normal')
  const [gameResult,   setGameResult]  = useState(null)  // 'win' | 'loss' | 'draw' | null
  const [coach,        setCoach]       = useState('Welcome! Make your first move — try e4 or d4 to control the center.')
  const [coachLoading, setCoachLoading]= useState(false)
  const [concept,      setConcept]     = useState(CONCEPTS[0])
  const [difficulty,   setDifficultyState] = useState(2)
  const [hint,         setHint]        = useState(null)
  const [hintLoading,  setHintLoading] = useState(false)
  const [lastMove,     setLastMove]    = useState(null)
  const [gameOver,     setGameOver]    = useState(false)

  // ── Sync board position ────────────────────────────────────────────
  const syncState = useCallback(() => {
    setPosition(gameRef.current.fen())
  }, [])

  // ── End-of-game detection ──────────────────────────────────────────
  const checkGameOver = useCallback((g) => {
    if (!g.isGameOver()) return false

    let msg
    let result

    if (g.isCheckmate()) {
      if (g.turn() === 'w') {
        // White to move but in checkmate → Black (AI) won
        msg    = 'Checkmate — the AI wins. Try again!'
        result = 'loss'
      } else {
        // Black to move but in checkmate → White (player) won
        msg    = 'Checkmate — you win!'
        result = 'win'
      }
    } else if (g.isStalemate())          { msg = "Stalemate — it's a draw!";          result = 'draw' }
    else if (g.isInsufficientMaterial()) { msg = 'Draw — insufficient material!';      result = 'draw' }
    else if (g.isThreefoldRepetition())  { msg = 'Draw — threefold repetition!';       result = 'draw' }
    else                                 { msg = 'Draw!';                              result = 'draw' }

    setStatus(msg)
    setStatusType('gameover')
    setGameResult(result)
    setGameOver(true)
    setCoach(result === 'win'
      ? 'Amazing — you won! Every game sharpens your pattern recognition.'
      : result === 'draw'
      ? 'A well-fought draw. Review your moves to find where you could have pressed for a win.'
      : 'The AI won this time. Study where things went wrong and try again — every loss teaches something.')
    return true
  }, [])

  // ── Fetch best-move hint for the player ───────────────────────────
  const fetchHint = useCallback(async () => {
    const g = gameRef.current
    if (g.turn() !== 'w' || g.isGameOver()) return
    setHintLoading(true)
    setHint(null)
    try {
      const data = await apiFetch('/api/hint', { fen: g.fen(), difficulty: DIFFICULTY_DEPTH[difficulty] ?? difficulty })
      setHint(data.hint ?? null)
    } catch (err) {
      console.error('Hint error:', err.message)
    } finally {
      setHintLoading(false)
    }
  }, [difficulty])

  // ── Fetch coaching explanation ─────────────────────────────────────
  const fetchExplanation = useCallback(async ({ piece, from, to, san, moveNumber, isPlayerMove }) => {
    setCoachLoading(true)
    setCoach('Analysing the move…')
    try {
      const recentMoves = gameRef.current.history().slice(-6).join(' ')
      const data = await apiFetch('/api/explain', {
        piece, from, to, san, moveNumber,
        recentMoves, isPlayerMove,
      })
      setCoach(data.explanation || 'Good move! Think about what comes next.')
      setConcept(randomConcept())
    } catch (err) {
      console.error('Explain error:', err.message)
      setCoach(`${isPlayerMove ? 'You' : 'The AI'} played ${san}. Think about what this creates!`)
    } finally {
      setCoachLoading(false)
    }
  }, [])

  // ── Fetch AI move ──────────────────────────────────────────────────
  const fetchAIMove = useCallback(async () => {
    const g = gameRef.current
    if (g.turn() !== 'b' || g.isGameOver()) return

    setStatus('AI is thinking…')
    setStatusType('thinking')

    try {
      const data = await apiFetch('/api/move', { fen: g.fen(), difficulty: DIFFICULTY_DEPTH[difficulty] ?? difficulty })
      if (!data.move) return

      const { from, to, promotion } = data.move
      const result = g.move({ from, to, promotion: promotion ?? undefined })
      if (!result) return

      if (result.captured) {
        setCaptured(prev => ({ ...prev, w: [...prev.w, result.captured.toLowerCase()] }))
      }

      const entry = {
        san:   result.san,
        from, to,
        piece: PIECE_NAMES[result.piece] ?? 'Piece',
        color: 'b',
      }
      setMoveHistory(prev => [...prev, entry])
      setLastMove({ from, to })
      syncState()

      if (checkGameOver(g)) return
      setStatus('Your turn ♔')
      setStatusType('normal')

      fetchExplanation({
        piece: PIECE_NAMES[result.piece] ?? 'Piece',
        from, to,
        san:        result.san,
        moveNumber: Math.ceil(g.history().length / 2),
        isPlayerMove: false,
      })

      setTimeout(fetchHint, 200)
    } catch (err) {
      console.error('AI move error:', err.message)
      setStatus('Your turn ♔')
      setStatusType('normal')
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setCoach('⚠️ Cannot reach the server. Is it running? Run: cd chess-tutor/server && npm run dev')
      } else {
        setCoach(`⚠️ Server error (${err.message}). Check the server terminal.`)
      }
    }
  }, [difficulty, checkGameOver, fetchExplanation, fetchHint, syncState])

  // ── Player move ────────────────────────────────────────────────────
  const onDrop = useCallback((sourceSquare, targetSquare) => {
    if (gameOver || gameRef.current.turn() !== 'w') return false

    // Detect promotion directly from game state — avoids ambiguous piece string formats
    const movingPiece = gameRef.current.get(sourceSquare)
    const promotion   = movingPiece?.type === 'p' && targetSquare[1] === '8' ? 'q' : undefined

    let result
    try {
      result = gameRef.current.move({ from: sourceSquare, to: targetSquare, promotion })
    } catch { return false }
    if (!result) return false

    if (result.captured) {
      setCaptured(prev => ({ ...prev, b: [...prev.b, result.captured.toLowerCase()] }))
    }

    const entry = {
      san:   result.san,
      from:  sourceSquare,
      to:    targetSquare,
      piece: PIECE_NAMES[result.piece] ?? 'Piece',
      color: 'w',
    }
    setMoveHistory(prev => [...prev, entry])
    setLastMove({ from: sourceSquare, to: targetSquare })
    setHint(null)
    syncState()

    if (checkGameOver(gameRef.current)) return true
    setStatus('AI is thinking…')
    setStatusType('thinking')

    setTimeout(fetchAIMove, 100)

    fetchExplanation({
      piece: PIECE_NAMES[result.piece] ?? 'Piece',
      from:  sourceSquare,
      to:    targetSquare,
      san:   result.san,
      moveNumber:   Math.ceil(gameRef.current.history().length / 2),
      isPlayerMove: true,
    })

    return true
  }, [gameOver, checkGameOver, fetchAIMove, fetchExplanation, syncState])

  // ── Undo last two moves (player + AI) ─────────────────────────────
  const undoMove = useCallback(() => {
    const g = gameRef.current
    const count = Math.min(2, g.history().length)
    for (let i = 0; i < count; i++) g.undo()
    setMoveHistory(prev => prev.slice(0, -count))
    setCaptured(() => {
      const hist = g.history({ verbose: true })
      const w = [], b = []
      for (const m of hist) {
        if (m.captured) (m.color === 'w' ? b : w).push(m.captured)
      }
      return { w, b }
    })
    setGameOver(false)
    setGameResult(null)
    setStatus('Your turn ♔')
    setStatusType('normal')
    setCoach('Move undone! Try a different approach.')
    setLastMove(null)
    setHint(null)
    syncState()
  }, [syncState])

  // ── New game ───────────────────────────────────────────────────────
  const newGame = useCallback(() => {
    gameRef.current = new Chess()
    setMoveHistory([])
    setCaptured({ w: [], b: [] })
    setStatus('Your turn — you play White!')
    setStatusType('normal')
    setGameResult(null)
    setCoach('New game! Try e4 or d4 to fight for the center.')
    setConcept(randomConcept())
    setLastMove(null)
    setHint(null)
    setGameOver(false)
    syncState()
  }, [syncState])

  // ── Difficulty ─────────────────────────────────────────────────────
  const setDifficulty = useCallback((level) => {
    setDifficultyState(level)
  }, [])

  return {
    position, moveHistory, captured, status, statusType, gameResult,
    coach, coachLoading, concept, difficulty, lastMove, gameOver,
    hint, hintLoading, fetchHint,
    onDrop, undoMove, newGame, setDifficulty,
    legalMoves: () => gameRef.current.moves({ verbose: true }),
  }
}
