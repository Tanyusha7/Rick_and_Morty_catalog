import type { Character, CharactersResponse } from './types'

const API_URL = 'https://rickandmortyapi.com/api/character'

export async function fetchCharacters(signal?: AbortSignal): Promise<Character[]> {
  const response = await fetch(API_URL, { signal })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  const data = (await response.json()) as Partial<CharactersResponse> | null
  if (!Array.isArray(data?.results)) {
    throw new Error('Unexpected response: "results" is not an array')
  }
  return data.results
}
