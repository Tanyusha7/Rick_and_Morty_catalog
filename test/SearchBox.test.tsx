import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchBox } from '../src/components/SearchBox'
import { makeCharacters } from './fixtures'

describe('SearchBox keyboard', () => {
  const characters = makeCharacters(3)

  function renderOpen() {
    const onChange = vi.fn()
    render(<SearchBox value="Test" onChange={onChange} suggestions={characters} onSelect={() => {}} />)
    const input = screen.getByRole('combobox')
    fireEvent.focus(input)
    return { input, onChange }
  }

  it('highlights the last suggestion on the first ArrowUp', () => {
    const { input } = renderOpen()

    fireEvent.keyDown(input, { key: 'ArrowUp' })

    const options = screen.getAllByRole('option')
    expect(options[2]).toHaveAttribute('aria-selected', 'true')
    expect(input).toHaveAttribute('aria-activedescendant', options[2].id)
  })

  it('highlights the first suggestion on the first ArrowDown', () => {
    const { input } = renderOpen()

    fireEvent.keyDown(input, { key: 'ArrowDown' })

    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true')
  })

  it('closes the open list on Escape without letting the browser clear the field', () => {
    const { input, onChange } = renderOpen()

    const notPrevented = fireEvent.keyDown(input, { key: 'Escape' })

    expect(notPrevented).toBe(false)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('keeps the default Escape behavior when the list is closed', () => {
    const { input } = renderOpen()
    fireEvent.keyDown(input, { key: 'Escape' })

    const notPrevented = fireEvent.keyDown(input, { key: 'Escape' })

    expect(notPrevented).toBe(true)
  })
})

describe('SearchBox suggestion avatar', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows the placeholder after a failed load and retries after 10 seconds', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const [character] = makeCharacters(1)
    const { container } = render(
      <SearchBox value="Test" onChange={() => {}} suggestions={[character]} onSelect={() => {}} />,
    )
    fireEvent.focus(screen.getByRole('combobox'))
    const avatar = container.querySelector('[role=option] img')
    expect(avatar).toHaveAttribute('src', character.image)

    fireEvent.error(avatar!)
    expect(avatar).toHaveAttribute('src', '/placeholder.svg')

    act(() => vi.advanceTimersByTime(10_000))
    expect(avatar).toHaveAttribute('src', character.image)
  })
})
