import type { Character, CharactersResponse } from '../src/types'

export function makeCharacter(id: number, name: string, overrides: Partial<Character> = {}): Character {
  return {
    id,
    name,
    image: `https://example.test/avatar/${id}.jpeg`,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: 'https://example.test/location/3' },
    episode: ['https://example.test/episode/1', 'https://example.test/episode/2'],
    ...overrides,
  }
}

export function makeCharacters(count: number): Character[] {
  return Array.from({ length: count }, (_, index) => makeCharacter(index + 1, `Test Character ${index + 1}`))
}

export function makeResponse(characters: Character[]): CharactersResponse {
  return {
    info: { count: characters.length, pages: 1, next: null, prev: null },
    results: characters,
  }
}
