import { useTheme } from '../contexts/ThemeContext'

export default function ThemeToggle() {
  const { isDark, toggle } = useTheme()

  return (
    <button
      onClick={toggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{
        background: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.07)',
        border: '1px solid var(--border)',
        color: 'var(--text-primary)',
      }}
      className="w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all hover:scale-110 hover:border-brand cursor-pointer"
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  )
}
