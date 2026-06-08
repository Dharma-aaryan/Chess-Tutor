import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, SignIn, SignUp } from '@clerk/clerk-react'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import ThemeToggle from './components/ThemeToggle'
import GamePage from './pages/GamePage'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
          <Route path="/sign-up" element={<AuthPage mode="sign-up" />} />
          <Route
            path="/"
            element={
              <>
                <SignedIn><GamePage /></SignedIn>
                <SignedOut><Navigate to="/sign-in" replace /></SignedOut>
              </>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

/* ── Auth page with split-panel layout ─────────────────────────────── */
function AuthPage({ mode }) {
  const { isDark } = useTheme()

  const clerkAppearance = {
    variables: {
      colorPrimary:        '#e94560',
      colorBackground:     isDark ? '#1e293b' : '#ffffff',
      colorText:           isDark ? '#f1f5f9' : '#0f172a',
      colorTextSecondary:  isDark ? '#94a3b8' : '#64748b',
      colorInputBackground:isDark ? 'rgba(255,255,255,0.07)' : '#f8fafc',
      colorInputText:      isDark ? '#f1f5f9' : '#0f172a',
      colorNeutral:        isDark ? '#f1f5f9' : '#0f172a',
      borderRadius:        '10px',
      fontFamily:          "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-app)' }}>

      {/* ── Left branding panel (hidden on mobile) ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-10"
        style={{
          background: isDark
            ? 'linear-gradient(160deg, #0f172a 0%, #1a1a3e 50%, #0f1f3a 100%)'
            : 'linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <span className="text-4xl">♟</span>
          <span className="text-2xl font-bold text-white tracking-tight">Chess Tutor</span>
        </div>

        {/* Centre content */}
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Learn chess the<br />
              <span style={{ color: '#e94560' }}>smart way.</span>
            </h1>
            <p className="text-lg" style={{ color: '#94a3b8' }}>
              Play against an AI opponent that explains every move — so you actually understand why, not just what.
            </p>
          </div>

          {/* Feature list */}
          <ul className="space-y-4">
            {[
              { icon: '🤖', text: 'AI opponent with 3 difficulty levels' },
              { icon: '💡', text: 'Real-time coaching after every move' },
              { icon: '📚', text: 'Explains tactics, strategy & concepts' },
              { icon: '🔒', text: 'Secure — your account, your progress' },
            ].map(({ icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="text-xl w-8 text-center">{icon}</span>
                <span style={{ color: '#cbd5e1' }}>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p style={{ color: '#475569' }} className="text-sm">
          Secured by Clerk · Built with ♥ and Claude
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col">

        {/* Top bar */}
        <div className="flex justify-between items-center px-6 py-4">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2">
            <span className="text-2xl">♟</span>
            <span className="font-bold" style={{ color: '#e94560' }}>Chess Tutor</span>
          </div>
          <div className="hidden lg:block" />

          <ThemeToggle />
        </div>

        {/* Clerk form centred */}
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          {mode === 'sign-in' ? (
            <SignIn
              routing="path"
              path="/sign-in"
              signUpUrl="/sign-up"
              appearance={clerkAppearance}
            />
          ) : (
            <SignUp
              routing="path"
              path="/sign-up"
              signInUrl="/sign-in"
              appearance={clerkAppearance}
            />
          )}
        </div>
      </div>
    </div>
  )
}
