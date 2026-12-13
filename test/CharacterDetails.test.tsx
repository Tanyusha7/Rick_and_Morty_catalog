import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CharacterDetails } from '../src/components/CharacterDetails'
import type { Character } from '../src/types'
import { makeCharacter } from './fixtures'

function rowValue(label: string) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling
}

describe('CharacterDetails', () => {
  const character = makeCharacter(1, 'Rick Sanchez', {
    status: 'Alive',
    species: 'Human',
    type: 'Clone',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: 'https://example.test/location/1' },
    location: { name: 'Citadel of Ricks', url: 'https://example.test/location/3' },
    episode: ['https://example.test/episode/1', 'https://example.test/episode/2', 'https://example.test/episode/3'],
  })

  it('shows the image, the name and all details', () => {
    render(<CharacterDetails character={character} onClose={() => {}} />)

    const dialog = screen.getByRole('dialog', { name: 'Rick Sanchez' })
    expect(within(dialog).getByRole('img', { name: 'Rick Sanchez' })).toHaveAttribute('src', character.image)
    expect(rowValue('Status')).toHaveTextContent('Alive')
    expect(rowValue('Species')).toHaveTextContent('Human')
    expect(rowValue('Type')).toHaveTextContent('Clone')
    expect(rowValue('Gender')).toHaveTextContent('Male')
    expect(rowValue('Origin')).toHaveTextContent('Earth (C-137)')
    expect(rowValue('Last known location')).toHaveTextContent('Citadel of Ricks')
    expect(rowValue('Episodes')).toHaveTextContent('3 episodes')
  })

  it('shows "unknown" values as Unknown', () => {
    render(
      <CharacterDetails
        character={{ ...character, status: 'unknown', origin: { name: 'unknown', url: '' } }}
        onClose={() => {}}
      />,
    )

    expect(rowValue('Status')).toHaveTextContent('Unknown')
    expect(rowValue('Origin')).toHaveTextContent('Unknown')
  })

  it('hides empty and missing values and never shows undefined or null', () => {
    const broken = {
      ...character,
      type: '',
      gender: '   ',
      species: null,
      origin: undefined,
      location: { name: null, url: '' },
      episode: [],
    } as unknown as Character
    render(<CharacterDetails character={broken} onClose={() => {}} />)

    const dialog = screen.getByRole('dialog')
    for (const label of ['Type', 'Gender', 'Species', 'Origin', 'Last known location', 'Episodes']) {
      expect(within(dialog).queryByText(label, { selector: 'dt' })).not.toBeInTheDocument()
    }
    expect(rowValue('Status')).toHaveTextContent('Alive')
    expect(dialog.textContent).not.toMatch(/undefined|null/)
    dialog.querySelectorAll('dd').forEach((value) => expect(value.textContent?.trim()).not.toBe(''))
  })

  it('shows "1 episode" for a single episode', () => {
    render(<CharacterDetails character={{ ...character, episode: ['https://example.test/episode/1'] }} onClose={() => {}} />)

    expect(rowValue('Episodes')).toHaveTextContent('1 episode')
  })

  it('closes with the close button, Escape and a click outside the panel', () => {
    const onClose = vi.fn()
    render(<CharacterDetails character={character} onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)

    const backdrop = screen.getByTestId('dialog-backdrop')
    fireEvent.mouseDown(backdrop)
    fireEvent.click(backdrop)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('stays open when a text selection starts in the panel and ends outside it', () => {
    const onClose = vi.fn()
    render(<CharacterDetails character={character} onClose={onClose} />)

    // The browser sends the click to the common ancestor of the mousedown and mouseup targets: the backdrop.
    fireEvent.mouseDown(screen.getByRole('heading', { name: 'Rick Sanchez' }))
    fireEvent.click(screen.getByTestId('dialog-backdrop'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('stays open on a click inside the panel and on other keys', () => {
    const onClose = vi.fn()
    render(<CharacterDetails character={character} onClose={onClose} />)

    fireEvent.click(screen.getByRole('dialog'))
    fireEvent.click(screen.getByRole('heading', { name: 'Rick Sanchez' }))
    fireEvent.keyDown(document, { key: 'Enter' })

    expect(onClose).not.toHaveBeenCalled()
  })

  it('stays open when the second press of a double-click on a card lands on the backdrop', () => {
    const onClose = vi.fn()
    render(<CharacterDetails character={character} onClose={onClose} />)
    const backdrop = screen.getByTestId('dialog-backdrop')

    // The first click opened the modal; the second press of the same double-click has detail 2.
    fireEvent.mouseDown(backdrop, { detail: 2 })
    fireEvent.click(backdrop, { detail: 2 })

    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps Tab and Shift+Tab focus inside the dialog', () => {
    render(<CharacterDetails character={character} onClose={() => {}} />)
    const closeButton = screen.getByRole('button', { name: 'Close' })

    // fireEvent returns false when the handler called preventDefault, so the browser does not move focus.
    expect(fireEvent.keyDown(closeButton, { key: 'Tab' })).toBe(false)
    expect(closeButton).toHaveFocus()

    screen.getByRole('dialog').focus()
    expect(fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Tab', shiftKey: true })).toBe(false)
    expect(closeButton).toHaveFocus()
  })

  it('moves focus to the close button and locks page scroll while open', () => {
    const { unmount } = render(<CharacterDetails character={character} onClose={() => {}} />)

    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
