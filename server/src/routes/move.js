const express  = require('express')
const { Chess } = require('chess.js')
const { getBestMove } = require('../chess/engine')

const router = express.Router()

// Depth + randomness per difficulty level (matches client DIFFICULTY_DEPTH map)
const DIFFICULTY = {
  1: { depth: 1, randomness: 0.35 },  // Apprentice
  2: { depth: 2, randomness: 0.0  },  // Knight
  3: { depth: 3, randomness: 0.0  },  // Master
  4: { depth: 3, randomness: 0.0  },  // Grandmaster (same depth, no randomness)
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
