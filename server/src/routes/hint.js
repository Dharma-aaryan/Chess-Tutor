const express    = require('express')
const { Chess }  = require('chess.js')
const { getBestMove } = require('../chess/engine')

const router = express.Router()

let _anthropicClient = null
function getClient() {
  if (_anthropicClient) return _anthropicClient
  if (!process.env.ANTHROPIC_API_KEY) return null
  const { default: Anthropic } = require('@anthropic-ai/sdk')
  _anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _anthropicClient
}

const PIECE_NAMES = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' }

/**
 * POST /api/hint
 * Body: { fen, difficulty }
 * Returns: { san, from, to, piece, explanation }
 */
router.post('/', async (req, res) => {
  const { fen, difficulty = 2 } = req.body
  if (!fen) return res.status(400).json({ error: 'fen is required' })

  let game
  try { game = new Chess(fen) } catch { return res.status(400).json({ error: 'Invalid FEN' }) }

  if (game.isGameOver() || game.turn() !== 'w') return res.json({ hint: null })

  // Use the requested difficulty depth (min 2 so hints are always reasonable)
  const hintDepth = Math.max(difficulty, 2)
  const bestMove = getBestMove(fen, hintDepth, 0)
  if (!bestMove) return res.json({ hint: null })

  // Apply move to get SAN
  const tempGame = new Chess(fen)
  const result   = tempGame.move(bestMove)
  if (!result) return res.json({ hint: null })

  const pieceName = PIECE_NAMES[result.piece] ?? 'Piece'
  const san       = result.san

  const client = getClient()
  if (!client) {
    return res.json({
      hint: {
        san, from: bestMove.from, to: bestMove.to, piece: pieceName,
        explanation: `Consider ${san} — moving your ${pieceName} from ${bestMove.from} to ${bestMove.to}. Add ANTHROPIC_API_KEY for a full explanation!`,
      },
    })
  }

  const prompt = `You are a chess coach giving a beginner a move hint.

The best move right now is: ${san} (${pieceName} from ${bestMove.from} to ${bestMove.to}).

Write 2 sentences only — no bullet points:
1. Name the move and briefly say what it does on the board.
2. Explain in simple language WHY this is the best move — what plan, threat, or improvement it creates.

Keep it under 50 words. Be specific and helpful.`

  try {
    const message = await client.messages.create({
      model:      'claude-haiku-4-5',
      max_tokens: 120,
      messages:   [{ role: 'user', content: prompt }],
    })
    return res.json({
      hint: {
        san, from: bestMove.from, to: bestMove.to, piece: pieceName,
        explanation: message.content[0]?.text ?? `Try ${san} with your ${pieceName}.`,
      },
    })
  } catch (err) {
    console.error('Hint Anthropic error:', err.message)
    return res.json({
      hint: {
        san, from: bestMove.from, to: bestMove.to, piece: pieceName,
        explanation: `Consider ${san} — moving your ${pieceName} from ${bestMove.from} to ${bestMove.to}.`,
      },
    })
  }
})

module.exports = router
