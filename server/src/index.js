require('dotenv').config()

const express = require('express')
const helmet  = require('helmet')
const cors    = require('cors')
const { apiLimiter } = require('./middleware/rateLimiter')
const moveRouter    = require('./routes/move')
const explainRouter = require('./routes/explain')
const hintRouter    = require('./routes/hint')

const app  = express()
const PORT = process.env.PORT || 3001

// ── Security headers ──────────────────────────────────────────────────
app.use(helmet())

// ── CORS — only the React dev server (or production URL) may call us ──
app.use(cors({
  origin:      process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}))

// ── Body parsing ──────────────────────────────────────────────────────
app.use(express.json({ limit: '16kb' }))

// ── Health check ──────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }))

// ── Request logger ────────────────────────────────────────────────────
app.use('/api', (req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ── API routes (rate-limited) ─────────────────────────────────────────
app.use('/api',         apiLimiter)
app.use('/api/move',    moveRouter)
app.use('/api/explain', explainRouter)
app.use('/api/hint',    hintRouter)

// ── 404 ───────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Not found' }))

// ── Global error handler ──────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Server error:', err.message)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`\n✅  Chess Tutor server → http://localhost:${PORT}`)
  console.log(`    Coaching : ${process.env.ANTHROPIC_API_KEY ? '✅ Anthropic enabled' : '⚠️  No API key — fallback messages only'}`)
  console.log(`    CORS     : ${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}\n`)
})
