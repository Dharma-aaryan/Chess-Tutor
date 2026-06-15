import { useState, useCallback } from 'react'
import { Chessboard } from 'react-chessboard'

export default function Board({
  boardSize, position, onDrop,
  lastMove, hintMove, legalMoves,
  gameOver, isAITurn,
}) {
  const size = boardSize ?? 640

  const [selectedSquare, setSelectedSquare] = useState(null)
  const [optionSquares,  setOptionSquares]  = useState({})

  // ── Show legal-move dots for a square ──────────────────────────────
  const showMoveOptions = useCallback((square) => {
    // Only show options when it's the player's turn
    if (isAITurn || gameOver) {
      setOptionSquares({})
      setSelectedSquare(null)
      return false
    }
    const moves = legalMoves().filter(m => m.from === square)
    if (!moves.length) {
      setOptionSquares({})
      setSelectedSquare(null)
      return false
    }
    const highlights = { [square]: { background: 'rgba(212,175,55,0.48)' } }
    for (const m of moves) {
      highlights[m.to] = {
        background: m.captured
          ? 'radial-gradient(circle, rgba(212,175,55,0.80) 55%, transparent 60%)'
          : 'radial-gradient(circle, rgba(212,175,55,0.28) 27%, transparent 31%)',
        borderRadius: '50%',
      }
    }
    setOptionSquares(highlights)
    setSelectedSquare(square)
    return true
  }, [legalMoves, isAITurn, gameOver])

  // ── Click-to-move handler ──────────────────────────────────────────
  const onSquareClick = useCallback((square) => {
    // BLOCK all clicks during AI turn or game over
    if (gameOver || isAITurn) {
      setSelectedSquare(null)
      setOptionSquares({})
      return
    }

    if (selectedSquare) {
      const hit = legalMoves().find(m => m.from === selectedSquare && m.to === square)
      if (hit) {
        onDrop(selectedSquare, square)
        setSelectedSquare(null)
        setOptionSquares({})
        return
      }
    }
    showMoveOptions(square)
  }, [selectedSquare, gameOver, isAITurn, legalMoves, onDrop, showMoveOptions])

  // ── Square highlights ──────────────────────────────────────────────
  const squareStyles = {}

  // Last move — gold tint
  if (lastMove) {
    squareStyles[lastMove.from] = { backgroundColor: 'rgba(212,175,55,0.26)' }
    squareStyles[lastMove.to]   = { backgroundColor: 'rgba(212,175,55,0.26)' }
  }

  // Hint — teal highlight (only show when it's player's turn)
  if (hintMove && !isAITurn) {
    squareStyles[hintMove.from] = { backgroundColor: 'rgba(56,189,248,0.34)' }
    squareStyles[hintMove.to]   = {
      backgroundColor: 'rgba(56,189,248,0.44)',
      boxShadow: 'inset 0 0 0 3px rgba(56,189,248,0.80)',
    }
  }

  // Option squares override (on top of everything)
  Object.assign(squareStyles, optionSquares)

  return (
    <div style={{ width: size, height: size, flexShrink: 0, position: 'relative' }}>
      {/* Subtle dim overlay during AI turn */}
      {isAITurn && !gameOver && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.18)',
            zIndex: 2,
            pointerEvents: 'none',
            borderRadius: 2,
            transition: 'opacity 0.2s',
          }}
        />
      )}

      <Chessboard
        boardWidth={size}
        position={position}
        onPieceDrop={(src, tgt, piece) => {
          // Extra guard: reject if AI is thinking or it's not white's turn
          if (isAITurn || gameOver) return false
          setSelectedSquare(null)
          setOptionSquares({})
          return onDrop(src, tgt, piece)
        }}
        onSquareClick={onSquareClick}
        customBoardStyle={{ borderRadius: '2px' }}
        customLightSquareStyle={{ backgroundColor: '#f0d9b5' }}
        customDarkSquareStyle ={{ backgroundColor: '#b58863' }}
        customSquareStyles={squareStyles}
        boardOrientation="white"
        animationDuration={260}
        // KEY FIX: only white pieces are draggable, only on player's turn
        isDraggablePiece={({ piece }) => !gameOver && !isAITurn && piece[0] === 'w'}
        showBoardNotation
      />
    </div>
  )
}
