import { useState, useCallback } from 'react'
import { Chessboard } from 'react-chessboard'

const BOARD_SIZE = 480   // explicit px width — required by react-chessboard

export default function Board({ position, onDrop, lastMove, legalMoves, gameOver }) {
  const [selectedSquare, setSelectedSquare] = useState(null)
  const [optionSquares,  setOptionSquares]  = useState({})

  // Highlight the squares a selected piece can legally move to
  const showMoveOptions = useCallback((square) => {
    const moves = legalMoves().filter(m => m.from === square)
    if (!moves.length) { setOptionSquares({}); setSelectedSquare(null); return false }

    const highlights = { [square]: { background: 'rgba(126,200,80,0.55)' } }
    for (const m of moves) {
      highlights[m.to] = {
        background: m.captured
          ? 'radial-gradient(circle, rgba(233,69,96,.65) 55%, transparent 60%)'
          : 'radial-gradient(circle, rgba(0,0,0,.20) 28%, transparent 32%)',
        borderRadius: '50%',
      }
    }
    setOptionSquares(highlights)
    setSelectedSquare(square)
    return true
  }, [legalMoves])

  // Click-to-move (complement to drag-and-drop)
  const onSquareClick = useCallback((square) => {
    if (gameOver) return

    if (selectedSquare) {
      const hit = legalMoves().find(m => m.from === selectedSquare && m.to === square)
      if (hit) {
        onDrop(selectedSquare, square, hit.piece ?? 'p')
        setSelectedSquare(null)
        setOptionSquares({})
        return
      }
    }
    showMoveOptions(square)
  }, [selectedSquare, gameOver, legalMoves, onDrop, showMoveOptions])

  // Build square highlight map
  const squareStyles = {}
  if (lastMove) {
    squareStyles[lastMove.from] = { backgroundColor: 'rgba(255,215,0,0.38)' }
    squareStyles[lastMove.to]   = { backgroundColor: 'rgba(255,215,0,0.38)' }
  }
  Object.assign(squareStyles, optionSquares)

  return (
    <div style={{ width: BOARD_SIZE, height: BOARD_SIZE, flexShrink: 0 }}>
      <Chessboard
        boardWidth={BOARD_SIZE}
        position={position}
        onPieceDrop={(src, tgt, piece) => {
          setSelectedSquare(null)
          setOptionSquares({})
          return onDrop(src, tgt, piece)
        }}
        onSquareClick={onSquareClick}
        customBoardStyle={{
          borderRadius: '8px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.45)',
        }}
        customLightSquareStyle={{ backgroundColor: '#f0d9b5' }}
        customDarkSquareStyle ={{ backgroundColor: '#b58863' }}
        customSquareStyles={squareStyles}
        boardOrientation="white"
        animationDuration={180}
        arePiecesDraggable={!gameOver}
      />
    </div>
  )
}
