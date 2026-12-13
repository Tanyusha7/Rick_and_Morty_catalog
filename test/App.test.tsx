import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { makeCharacters, makeResponse } from './fixtures'

const API_URL = 'https://rickandmortyapi.com/api/character'

describe('App', () => {
  it('shows the loading indicator while data is loading', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))

    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('renders 20 cards with an image and a name', async () => {
    const characters = makeCharacters(20)
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(makeResponse(characters)), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    const cards = await screen.findAllByRole('article')
    expect(cards).toHaveLength(20)
    characters.forEach((character) => {
      const image = screen.getByRole('img', { name: character.name })
      expect(image).toHaveAttribute('src', character.image)
      expect(screen.getByRole('heading', { level: 2, name: character.name })).toBeInTheDocument()
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(API_URL, expect.objectContaining({ signal: expect.any(AbortSignal) }))
  })

  it('shows an error message when the server returns an error status', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })))

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load characters.')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('shows an error message when a 200 response has no results array', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })))

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load characters.')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('shows an error message when the network request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load characters.')
  })
})
