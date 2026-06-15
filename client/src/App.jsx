import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, SignIn, SignUp } from '@clerk/clerk-react'
import { ThemeProvider } from './contexts/ThemeContext'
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

/* ── Auth page — warm parchment split layout ───────────────────────── */
function AuthPage({ mode }) {

  const clerkAppearance = {
    variables: {
      colorPrimary:         '#9A6E10',
      colorBackground:      '#EDE4C6',
      colorText:            '#1C1208',
      colorTextSecondary:   '#5C4520',
      colorInputBackground: '#F2EAD0',
      colorInputText:       '#1C1208',
      colorNeutral:         '#5C4520',
      borderRadius:         '12px',
      fontFamily:           "'Lato', 'Inter', system-ui, sans-serif",
      fontSize:             '14px',
    },
    elements: {
      card: {
        background: '#EDE4C6',
        border: '1px solid rgba(120,80,30,0.18)',
        boxShadow: '0 8px 40px rgba(80,45,5,0.14)',
        borderRadius: '18px',
      },
      headerTitle: {
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        color: '#1C1208',
        fontWeight: 600,
      },
      headerSubtitle: { color: '#5C4520' },
      socialButtonsBlockButton: {
        background: '#F2EAD0',
        border: '1px solid rgba(120,80,30,0.22)',
        color: '#1C1208',
        borderRadius: '10px',
        transition: 'box-shadow 0.2s',
      },
      dividerLine: { background: 'rgba(120,80,30,0.18)' },
      dividerText: { color: '#8C6A38' },
      formFieldLabel: { color: '#5C4520', fontWeight: 600 },
      formFieldInput: {
        background: '#F2EAD0',
        border: '1px solid rgba(120,80,30,0.22)',
        color: '#1C1208',
        borderRadius: '10px',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      },
      formButtonPrimary: {
        background: 'linear-gradient(135deg, #B88A18 0%, #9A6E10 55%, #7A5810 100%)',
        color: '#1a0e00',
        borderRadius: '10px',
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontWeight: 600,
        fontSize: '15px',
        letterSpacing: '0.04em',
        transition: 'filter 0.2s, transform 0.1s',
      },
      footerActionText: { color: '#8C6A38' },
      footerActionLink: { color: '#9A6E10', fontWeight: 700 },
      footer: {
        background: 'rgba(120,80,30,0.06)',
        borderTop: '1px solid rgba(120,80,30,0.14)',
        borderRadius: '0 0 18px 18px',
      },
      // Hide "Optional" hint only for the firstName field
      formFieldHintText__firstName: { display: 'none' },
      identityPreviewText: { color: '#5C4520' },
      identityPreviewEditButton: { color: '#9A6E10' },
    },
  }

  const features = [
    { icon: '♞', text: 'AI opponent with 4 difficulty levels' },
    { icon: '♝', text: 'Real-time coaching after every move' },
    { icon: '♜', text: 'Explains tactics, strategy & concepts' },
    { icon: '♛', text: 'Hints and best-move suggestions' },
  ]

  return (
    <div className="min-h-screen flex" style={{ background: '#F2EAD0' }}>

      {/* ── Left branding panel ── */}
      <div
        className="hidden lg:flex flex-col justify-between flex-shrink-0 p-10 animate-slide-left"
        style={{
          width: 420,
          background: 'linear-gradient(160deg, #E4D4A0 0%, #EDE4C6 50%, #E8DDB8 100%)',
          borderRight: '1px solid rgba(120,80,30,0.16)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3" style={{ animationDelay: '0.1s' }}>
          <div
            className="animate-piece-float flex items-center justify-center rounded-xl select-none"
            style={{
              width: 44, height: 44,
              background: 'rgba(120,80,30,0.10)',
              border: '1px solid rgba(120,80,30,0.22)',
              fontSize: 22,
            }}
          >♟</div>
          <span
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: 22,
              fontWeight: 600,
              color: '#9A6E10',
              letterSpacing: '0.04em',
            }}
          >Chess Tutor</span>
        </div>

        {/* Centre content */}
        <div className="space-y-8">
          <div
            className="animate-fade-up"
            style={{ animationDelay: '0.18s', animationDuration: '0.6s' }}
          >
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: 42,
                fontWeight: 700,
                color: '#1C1208',
                lineHeight: 1.2,
                marginBottom: 16,
              }}
            >
              Learn chess the<br />
              <span
                className="animate-glow-pulse"
                style={{ color: '#9A6E10', display: 'inline-block' }}
              >
                smart way.
              </span>
            </h1>
            <p style={{ fontSize: 15, color: '#5C4520', lineHeight: 1.75 }}>
              Play against an AI opponent that explains every move — so you actually understand why, not just what.
            </p>
          </div>

          {/* Feature list — staggered */}
          <ul className="space-y-4">
            {features.map(({ icon, text }, i) => (
              <li
                key={text}
                className="flex items-center gap-3 animate-fade-up"
                style={{
                  animationDelay: `${0.30 + i * 0.09}s`,
                  animationDuration: '0.5s',
                }}
              >
                <span
                  style={{
                    fontSize: 19,
                    color: '#9A6E10',
                    width: 28,
                    textAlign: 'center',
                    flexShrink: 0,
                    display: 'inline-block',
                    transition: 'transform 0.25s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.25) rotate(-8deg)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1) rotate(0deg)'}
                >{icon}</span>
                <span style={{ fontSize: 14, color: '#5C4520' }}>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p
          className="animate-fade-up"
          style={{ color: '#8C6A38', fontSize: 12, animationDelay: '0.7s' }}
        >
          Secured by Clerk · Built with ♥ and Claude
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col animate-slide-right" style={{ animationDelay: '0.08s' }}>

        {/* Mobile logo */}
        <div className="flex lg:hidden items-center gap-2 px-6 py-4">
          <span className="animate-piece-float" style={{ fontSize: 22 }}>♟</span>
          <span
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: 18,
              fontWeight: 600,
              color: '#9A6E10',
            }}
          >Chess Tutor</span>
        </div>

        {/* Clerk form centred */}
        <div className="flex-1 flex items-center justify-center px-4 py-8">
          <div
            className="animate-float-in"
            style={{ animationDelay: '0.22s', animationDuration: '0.45s', width: '100%', maxWidth: 480 }}
          >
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
    </div>
  )
}
