import type { Character, CharactersResponse } from '../src/types'

export function makeCharacters(count: number): Character[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Test Character ${index + 1}`,
    image: `https://example.test/avatar/${index + 1}.jpeg`,
  }))
}

export function makeResponse(characters: Character[]): CharactersResponse {
  return {
    info: { count: characters.length, pages: 1, next: null, prev: null },
    results: characters,
  }
}
