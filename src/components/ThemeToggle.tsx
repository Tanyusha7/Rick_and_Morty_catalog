import { useTheme } from '../hooks/useTheme'

function SunIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      onClick={toggleTheme}
      className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer items-center justify-between rounded-full px-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-offset-gray-950 ${
        dark ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-700'
      }`}
    >
      <SunIcon />
      <MoonIcon />
      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow transition-transform ${
          dark ? 'translate-x-8' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
