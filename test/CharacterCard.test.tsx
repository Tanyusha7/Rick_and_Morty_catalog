import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharacterCard } from '../src/components/CharacterCard'
import { makeCharacters } from './fixtures'

describe('CharacterCard', () => {
  const [character] = makeCharacters(1)

  it('shows the character image and name', () => {
    render(<CharacterCard character={character} />)

    expect(screen.getByRole('img', { name: character.name })).toHaveAttribute('src', character.image)
    expect(screen.getByRole('heading', { name: character.name })).toBeInTheDocument()
  })

  it('switches to the placeholder when the image fails to load', () => {
    render(<CharacterCard character={character} />)
    const image = screen.getByRole('img', { name: character.name })

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/placeholder.svg')

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/placeholder.svg')
  })
})
