import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { ThemeToggle } from '../src/components/ThemeToggle'
import { THEME_STORAGE_KEY } from '../src/hooks/useTheme'

const root = document.documentElement

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    root.classList.remove('dark')
  })

  it('starts light when <html> has no dark class', () => {
    render(<ThemeToggle />)

    expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'false')
    expect(root).not.toHaveClass('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  it('starts dark when <html> already has the dark class', () => {
    root.classList.add('dark')

    render(<ThemeToggle />)

    expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'true')
    expect(root).toHaveClass('dark')
  })

  it('toggles the theme on <html> and saves the choice', () => {
    render(<ThemeToggle />)
    const toggle = screen.getByRole('switch', { name: 'Dark theme' })

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(root).toHaveClass('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(root).not.toHaveClass('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })
})
