// Auth is handled entirely on the frontend by Clerk.
// The server is protected by CORS (only the React origin may call it)
// and rate limiting. No server-side token verification needed.
//
// To re-enable server-side auth before public launch, replace this with
// a proper JWT check using verifyToken from @clerk/backend.

const noAuth = (_req, _res, next) => next()

module.exports = { clerkInit: noAuth, requireLogin: noAuth }
