const rateLimit = require('express-rate-limit')

// General API limit — 120 requests per minute per IP
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
})

// Stricter limit on the coaching endpoint to protect Anthropic spend
// 20 explanation requests per minute per IP
const explainLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Explanation rate limit reached. Wait a moment.' },
})

module.exports = { apiLimiter, explainLimiter }
