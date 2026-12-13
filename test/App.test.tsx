import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import type { Character } from '../src/types'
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

describe('App search', () => {
  const allCharacters = makeCharacters(20)
  const ricks: Character[] = [
    { id: 101, name: 'Rick Sanchez', image: 'https://example.test/avatar/101.jpeg' },
    { id: 102, name: 'Rick Sanchez', image: 'https://example.test/avatar/102.jpeg' },
    { id: 103, name: 'Pickle Rick', image: 'https://example.test/avatar/103.jpeg' },
  ]

  function stubApi() {
    const fetchMock = vi.fn((url: string) => {
      if (url === API_URL) {
        return Promise.resolve(new Response(JSON.stringify(makeResponse(allCharacters)), { status: 200 }))
      }
      if (url === `${API_URL}/?name=rick`) {
        return Promise.resolve(new Response(JSON.stringify(makeResponse(ricks)), { status: 200 }))
      }
      return Promise.resolve(new Response('{"error":"There is nothing here"}', { status: 404 }))
    })
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  async function renderLoaded() {
    render(<App />)
    await screen.findAllByRole('article')
    return screen.getByRole('combobox', { name: 'Search by name' })
  }

  it('searches the API by name and shows the matching cards', async () => {
    const fetchMock = stubApi()
    const input = await renderLoaded()

    fireEvent.change(input, { target: { value: 'rick' } })

    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3))
    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/?name=rick`, expect.objectContaining({ signal: expect.any(AbortSignal) }))
  })

  it('shows a message when no character matches the name', async () => {
    stubApi()
    const input = await renderLoaded()

    fireEvent.change(input, { target: { value: 'zzzz' } })

    expect(await screen.findByText('No character with that name was found')).toBeInTheDocument()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('leaves only the selected character after a suggestion is picked', async () => {
    const fetchMock = stubApi()
    const input = await renderLoaded()

    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'rick' } })
    const options = await screen.findAllByRole('option')
    expect(options).toHaveLength(3)

    fireEvent.click(options[1])

    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(1)
    expect(screen.getByRole('img', { name: 'Rick Sanchez' })).toHaveAttribute('src', ricks[1].image)
    expect(input).toHaveValue('Rick Sanchez')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(fetchMock).not.toHaveBeenCalledWith(`${API_URL}/?name=Rick%20Sanchez`, expect.anything())
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('shows the full catalog again when the field is cleared', async () => {
    stubApi()
    const input = await renderLoaded()

    fireEvent.change(input, { target: { value: 'rick' } })
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3))
    fireEvent.change(input, { target: { value: '' } })

    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(20))
  })
})
