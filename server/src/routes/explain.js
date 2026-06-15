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

Write exactly 4 sentences — no bullet points, no headers, no labels:
1. Describe what piece moved and where in one clear sentence.
2. Explain the main idea or purpose of this move in plain language — define any chess term you use (like "fork", "pin", "development", "control").
3. Mention any immediate threat this move creates OR any weakness it might leave behind.
4. Give the student one concrete, actionable thing to focus on for their very next move.

Be warm, specific, and educational. Under 100 words total.`

  try {
    const message = await client.messages.create({
      model:      'claude-haiku-4-5',
      max_tokens: 280,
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
