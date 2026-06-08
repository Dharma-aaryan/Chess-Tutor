import { useState, useCallback, useRef } from 'react'
import { Chess } from 'chess.js'

const PIECE_NAMES = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }

const TIPS = [
  'Control the center — the squares e4, d4, e5, d5 are the most important on the board.',
  'Develop your pieces early! Move knights and bishops out before attacking.',
  'Castle early to protect your king and connect your rooks.',
  "Don't move the same piece twice in the opening unless you must.",
  'A fork attacks two enemy pieces at once with a single move — very powerful!',
  'A pin stops a piece from moving because it would expose something more valuable behind it.',
  'Rooks belong on open files — columns with no pawns blocking them.',
  'Bishops are long-range — keep diagonals open so they can be active.',
  'Before each move, ask: can my opponent capture my piece after I move it?',
  'A passed pawn (no enemy pawns in its way) is a major asset — push it toward promotion!',
  'In the endgame, your king becomes a fighting piece — activate it!',
  'Knights are most powerful in the center and weakest on the edges.',
  "Think about your opponent's plans, not just your own.",
  'When ahead in material, swap pieces to simplify the game.',
  'Doubled pawns (two pawns on the same file) are usually a weakness — avoid them.',
]

function randomTip() {
  return TIPS[Math.floor(Math.random() * TIPS.length)]
}

// Simple fetch wrapper — no auth headers needed (Clerk protects the UI)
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
  const [coach,        setCoach]       = useState('Welcome! Make your first move — try e4 or d4 to control the center.')
  const [coachLoading, setCoachLoading]= useState(false)
  const [tip,          setTip]         = useState(TIPS[0])
  const [difficulty,   setDifficultyState] = useState(2)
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
    if (g.isCheckmate()) {
      msg = g.turn() === 'w'
        ? '☠ Checkmate — the AI wins. Try again!'
        : '🎉 Checkmate — you win!'
    } else if (g.isStalemate())          msg = "🤝 Stalemate — it's a draw!"
    else if (g.isInsufficientMaterial()) msg = '🤝 Draw — insufficient material!'
    else if (g.isThreefoldRepetition())  msg = '🤝 Draw — threefold repetition!'
    else                                 msg = '🤝 Draw!'
    setStatus(msg)
    setStatusType('gameover')
    setGameOver(true)
    setCoach(g.turn() === 'b'
      ? 'Amazing — you won! 🏆 Every game sharpens your pattern recognition.'
      : 'The AI won this time. Study where things went wrong and try again — every loss teaches something.')
    return true
  }, [])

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
      const data = await apiFetch('/api/move', { fen: g.fen(), difficulty })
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
      setTip(randomTip())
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
  }, [difficulty, checkGameOver, fetchExplanation, syncState])

  // ── Player move ────────────────────────────────────────────────────
  const onDrop = useCallback((sourceSquare, targetSquare, piece) => {
    if (gameOver || gameRef.current.turn() !== 'w') return false

    const pieceType = piece?.slice(-1).toLowerCase()
    const promotion = pieceType === 'p' && targetSquare[1] === '8' ? 'q' : undefined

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
    setStatus('Your turn ♔')
    setStatusType('normal')
    setCoach('Move undone! Try a different approach.')
    setLastMove(null)
    syncState()
  }, [syncState])

  // ── New game ───────────────────────────────────────────────────────
  const newGame = useCallback(() => {
    gameRef.current = new Chess()
    setMoveHistory([])
    setCaptured({ w: [], b: [] })
    setStatus('Your turn — you play White!')
    setStatusType('normal')
    setCoach('New game! Try e4 or d4 to fight for the center.')
    setTip(randomTip())
    setLastMove(null)
    setGameOver(false)
    syncState()
  }, [syncState])

  // ── Difficulty ─────────────────────────────────────────────────────
  const setDifficulty = useCallback((level) => {
    setDifficultyState(level)
  }, [])

  return {
    position, moveHistory, captured, status, statusType,
    coach, coachLoading, tip, difficulty, lastMove, gameOver,
    onDrop, undoMove, newGame, setDifficulty,
    legalMoves: () => gameRef.current.moves({ verbose: true }),
  }
}
