import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

// Keep in sync with the inline script in index.html, which applies the saved theme before the first paint.
export const THEME_STORAGE_KEY = 'theme'

function readTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/**
 * Starts from the class that the head script in index.html put on <html>,
 * keeps that class in sync, and saves the theme only when the user toggles it.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage is blocked: the theme still changes for this visit.
    }
  }

  return { theme, toggleTheme }
}
