export interface Character {
  id: number
  name: string
  image: string
  status: string
  species: string
  type: string
  gender: string
  origin: CharacterPlace
  location: CharacterPlace
  episode: string[]
}

export interface CharacterPlace {
  name: string
  url: string
}

export interface CharactersResponse {
  info: {
    count: number
    pages: number
    next: string | null
    prev: string | null
  }
  results: Character[]
}
