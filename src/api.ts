import type { Character, CharactersResponse } from './types'

const API_URL = 'https://rickandmortyapi.com/api/character'

export async function fetchCharacters(signal?: AbortSignal, name?: string): Promise<Character[]> {
  const trimmedName = name?.trim() ?? ''
  const url = trimmedName ? `${API_URL}/?name=${encodeURIComponent(trimmedName)}` : API_URL
  const response = await fetch(url, { signal })
  // The API answers 404 when no character matches the name filter.
  if (trimmedName && response.status === 404) {
    return []
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  const data = (await response.json()) as Partial<CharactersResponse> | null
  if (!Array.isArray(data?.results)) {
    throw new Error('Unexpected response: "results" is not an array')
  }
  return data.results
}
