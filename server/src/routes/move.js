const express  = require('express')
const { Chess } = require('chess.js')
const { getBestMove } = require('../chess/engine')

const router = express.Router()

// Depth + randomness per difficulty level
const DIFFICULTY = {
  1: { depth: 1, randomness: 0.35 },  // Beginner
  2: { depth: 2, randomness: 0.0  },  // Intermediate
  3: { depth: 3, randomness: 0.0  },  // Advanced
}

/**
 * POST /api/move
 * Body: { fen: string, difficulty: 1|2|3 }
 * Returns: { move: { from, to, promotion } } or { move: null } if game is over
 */
router.post('/', (req, res) => {
  const { fen, difficulty = 2 } = req.body

  if (!fen || typeof fen !== 'string') {
    return res.status(400).json({ error: 'fen is required' })
  }

  // Validate the FEN
  let game
  try {
    game = new Chess(fen)
  } catch {
    return res.status(400).json({ error: 'Invalid FEN' })
  }

  if (game.isGameOver()) {
    return res.json({ move: null })
  }

  const level = DIFFICULTY[difficulty] ?? DIFFICULTY[2]
  const move  = getBestMove(fen, level.depth, level.randomness)

  res.json({ move })
})

module.exports = router
