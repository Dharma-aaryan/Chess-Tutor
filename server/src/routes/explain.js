const express        = require('express')
const { explainLimiter } = require('../middleware/rateLimiter')

const router = express.Router()

// ── Lazy Anthropic client ─────────────────────────────────────────────
// We delay creating the client until the first request so the server
// doesn't crash on startup when ANTHROPIC_API_KEY is not yet set.
let _anthropicClient = null

function getClient() {
  if (_anthropicClient) return _anthropicClient
  if (!process.env.ANTHROPIC_API_KEY) return null

  const { default: Anthropic } = require('@anthropic-ai/sdk')
  _anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _anthropicClient
}

/**
 * POST /api/explain
 * Body: { piece, from, to, san, moveNumber, recentMoves, isPlayerMove }
 * Returns: { explanation: string }
 */
router.post('/', explainLimiter, async (req, res) => {
  const { piece, from, to, san, moveNumber, recentMoves, isPlayerMove } = req.body

  if (!san) return res.status(400).json({ error: 'san is required' })

  const client = getClient()

  // No API key — return a helpful fallback immediately (no crash)
  if (!client) {
    const who = isPlayerMove ? 'You played' : 'The AI played'
    return res.json({
      explanation: `${who} ${san}. Add your ANTHROPIC_API_KEY to server/.env to get real coaching explanations!`,
    })
  }

  const mover  = isPlayerMove ? 'the student (White)' : 'the AI (Black)'
  const prompt = `You are a warm, encouraging chess coach teaching a complete beginner.

${mover} just played: ${san} (${piece ?? 'piece'} from ${from} to ${to}).
Move number: ${moveNumber ?? '?'}. Recent moves: ${recentMoves || 'opening'}.

Write exactly 3 short sentences — no bullet points, no headers:
1. Simply describe what piece moved and where.
2. Explain the main strategic or tactical idea behind this move in plain language (define any chess term you use).
3. Give the student one concrete thing to think about on their next turn.

Keep the tone friendly and encouraging. Under 70 words total.`

  try {
    const message = await client.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages:   [{ role: 'user', content: prompt }],
    })
    res.json({ explanation: message.content[0]?.text ?? '' })
  } catch (err) {
    console.error('Anthropic error:', err.message)
    res.json({
      explanation: `${isPlayerMove ? 'You' : 'The AI'} played ${san}. Think about what this move threatens before deciding your next turn!`,
    })
  }
})

module.exports = router
