import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CharacterCard } from '../src/components/CharacterCard'
import { makeCharacters } from './fixtures'

describe('CharacterCard', () => {
  const [character] = makeCharacters(1)

  it('shows the character image and name', () => {
    render(<CharacterCard character={character} onOpen={() => {}} />)

    expect(screen.getByRole('img', { name: character.name })).toHaveAttribute('src', character.image)
    expect(screen.getByRole('heading', { name: character.name })).toBeInTheDocument()
  })

  it('calls onOpen with its button when the card is clicked', () => {
    const onOpen = vi.fn()
    render(<CharacterCard character={character} onOpen={onOpen} />)
    const button = screen.getByRole('button', { name: character.name })

    fireEvent.click(button)

    expect(onOpen).toHaveBeenCalledWith(button)
  })

  it('switches to the placeholder when the image fails to load', () => {
    render(<CharacterCard character={character} onOpen={() => {}} />)
    const image = screen.getByRole('img', { name: character.name })

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/placeholder.svg')

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/placeholder.svg')
  })

  describe('retry after a failed load', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    function failAndWait(random: number, ms: number) {
      vi.spyOn(Math, 'random').mockReturnValue(random)
      render(<CharacterCard character={character} onOpen={() => {}} />)
      const image = screen.getByRole('img', { name: character.name })
      fireEvent.error(image)
      act(() => vi.advanceTimersByTime(ms))
      return image
    }

    it('retries after 12.5 seconds when the random value is in the middle', () => {
      const image = failAndWait(0.5, 12_499)
      expect(image).toHaveAttribute('src', '/placeholder.svg')

      act(() => vi.advanceTimersByTime(1))
      expect(image).toHaveAttribute('src', character.image)
    })

    it('retries no later than 15 seconds', () => {
      const image = failAndWait(0.9999, 14_998)
      expect(image).toHaveAttribute('src', '/placeholder.svg')

      act(() => vi.advanceTimersByTime(2))
      expect(image).toHaveAttribute('src', character.image)
    })

    it('loads the original image again after 10 seconds at the lowest random value', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0)
      render(<CharacterCard character={character} onOpen={() => {}} />)
      const image = screen.getByRole('img', { name: character.name })

      fireEvent.error(image)
      act(() => vi.advanceTimersByTime(9_999))
      expect(image).toHaveAttribute('src', '/placeholder.svg')

      act(() => vi.advanceTimersByTime(1))
      expect(image).toHaveAttribute('src', character.image)
    })

    it('keeps the placeholder when the retry fails too', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0)
      render(<CharacterCard character={character} onOpen={() => {}} />)
      const image = screen.getByRole('img', { name: character.name })

      fireEvent.error(image)
      act(() => vi.advanceTimersByTime(10_000))
      fireEvent.error(image)
      expect(image).toHaveAttribute('src', '/placeholder.svg')

      act(() => vi.advanceTimersByTime(60_000))
      expect(image).toHaveAttribute('src', '/placeholder.svg')
    })
  })
})
