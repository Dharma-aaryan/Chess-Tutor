const { Chess } = require('chess.js')

// Material values (centipawns)
const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }

// Piece-square tables — index 0 = a8 (top-left), index 63 = h1 (bottom-right)
// White uses the table as-is; black mirrors vertically: (7-r)*8+c
const PST = {
  p: [ 0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 25, 25, 10,  5,  5,
       0,  0,  0, 20, 20,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-20,-20, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0],

  n: [-50,-40,-30,-30,-30,-30,-40,-50,
      -40,-20,  0,  0,  0,  0,-20,-40,
      -30,  0, 10, 15, 15, 10,  0,-30,
      -30,  5, 15, 20, 20, 15,  5,-30,
      -30,  0, 15, 20, 20, 15,  0,-30,
      -30,  5, 10, 15, 15, 10,  5,-30,
      -40,-20,  0,  5,  5,  0,-20,-40,
      -50,-40,-30,-30,-30,-30,-40,-50],

  b: [-20,-10,-10,-10,-10,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5, 10, 10,  5,  0,-10,
      -10,  5,  5, 10, 10,  5,  5,-10,
      -10,  0, 10, 10, 10, 10,  0,-10,
      -10, 10, 10, 10, 10, 10, 10,-10,
      -10,  5,  0,  0,  0,  0,  5,-10,
      -20,-10,-10,-10,-10,-10,-10,-20],

  r: [ 0,  0,  0,  0,  0,  0,  0,  0,
       5, 10, 10, 10, 10, 10, 10,  5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  5,  5,  0,  0,  0],

  q: [-20,-10,-10, -5, -5,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5,  5,  5,  5,  0,-10,
       -5,  0,  5,  5,  5,  5,  0, -5,
        0,  0,  5,  5,  5,  5,  0, -5,
      -10,  5,  5,  5,  5,  5,  0,-10,
      -10,  0,  5,  0,  0,  0,  0,-10,
      -20,-10,-10, -5, -5,-10,-10,-20],

  k: [-30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20,
      -10,-20,-20,-20,-20,-20,-20,-10,
       20, 20,  0,  0,  0,  0, 20, 20,
       20, 30, 10,  0,  0, 10, 30, 20],
}

// Convert algebraic square ('e4') to PST index
function sqIdx(square) {
  const file = square.charCodeAt(0) - 97       // a=0 … h=7
  const rank = parseInt(square[1]) - 1          // 1=0 … 8=7
  return (7 - rank) * 8 + file                  // row 0 = rank 8
}

// Static evaluation — positive = white advantage
function evaluate(game) {
  const board = game.board()
  let score = 0
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c]
      if (!piece) continue
      const type  = piece.type                           // 'p','n','b','r','q','k'
      const color = piece.color                          // 'w' or 'b'
      const pstIdx = color === 'w' ? r * 8 + c : (7 - r) * 8 + c
      const val = PIECE_VALUES[type] + (PST[type] ? PST[type][pstIdx] : 0)
      score += color === 'w' ? val : -val
    }
  }
  return score
}

// Negamax with alpha-beta pruning — returns score from current player's perspective
function negamax(game, depth, alpha, beta) {
  if (game.isGameOver()) {
    if (game.isCheckmate()) return -99999  // current player is mated
    return 0                               // draw
  }
  if (depth === 0) {
    const raw = evaluate(game)
    return game.turn() === 'w' ? raw : -raw
  }

  const moves = game.moves()
  let best = -Infinity
  for (const move of moves) {
    game.move(move)
    const score = -negamax(game, depth - 1, -beta, -alpha)
    game.undo()
    if (score > best)  best  = score
    if (score > alpha) alpha = score
    if (alpha >= beta) break              // β cut-off
  }
  return best
}

/**
 * Return the best move for the current position.
 * @param {string} fen        - FEN string of the position
 * @param {number} depth      - search depth (1 = beginner, 2 = intermediate, 3 = advanced)
 * @param {number} randomness - 0–1 chance of playing a random legal move (adds beginner variety)
 * @returns {{ from, to, promotion }|null}
 */
function getBestMove(fen, depth = 2, randomness = 0) {
  const game  = new Chess(fen)
  const moves = game.moves({ verbose: true })
  if (!moves.length) return null

  // Shuffle first so equal-score moves vary each game
  moves.sort(() => Math.random() - 0.5)

  // Beginner mode: occasionally play a random move
  if (randomness > 0 && Math.random() < randomness) {
    const m = moves[0]
    return { from: m.from, to: m.to, promotion: m.promotion ?? null }
  }

  let best = null
  let bestScore = -Infinity
  for (const move of moves) {
    game.move(move)
    const score = -negamax(game, depth - 1, -Infinity, Infinity)
    game.undo()
    if (score > bestScore) {
      bestScore = score
      best = move
    }
  }

  if (!best) return null
  return { from: best.from, to: best.to, promotion: best.promotion ?? null }
}

module.exports = { getBestMove }
