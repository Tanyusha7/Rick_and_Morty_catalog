import { useEffect, useRef, useState } from 'react'
import { fetchCharacters } from './api'
import { CharacterCard } from './components/CharacterCard'
import { Loader } from './components/Loader'
import { SearchBox } from './components/SearchBox'
import { ThemeToggle } from './components/ThemeToggle'
import type { Character } from './types'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; characters: Character[]; query: string }

const SEARCH_DELAY_MS = 300

function App() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  // Set when a suggestion is picked: the query changes to its name, but the results must stay.
  const skipNextFetch = useRef(false)

  useEffect(() => {
    if (skipNextFetch.current) {
      skipNextFetch.current = false
      return
    }
    const controller = new AbortController()
    const delay = query.trim() === '' ? 0 : SEARCH_DELAY_MS
    const timer = setTimeout(() => {
      setState({ status: 'loading' })
      fetchCharacters(controller.signal, query)
        .then((characters) => setState({ status: 'success', characters, query }))
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          console.error(error)
          setState({ status: 'error' })
        })
    }, delay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  function handleQueryChange(value: string) {
    setQuery(value)
    setSelectedId(null)
  }

  function handleSelect(character: Character) {
    skipNextFetch.current = character.name !== query
    setQuery(character.name)
    setSelectedId(character.id)
  }

  const characters = state.status === 'success' ? state.characters : []
  // Results of an older query (while the new search is debounced) are not offered as suggestions.
  const suggestions = state.status === 'success' && state.query === query ? characters : []
  const shownCharacters =
    selectedId === null ? characters : characters.filter((character) => character.id === selectedId)

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl">
        <header className="relative mb-8">
          <h1 className="px-20 text-center text-3xl font-bold text-gray-900 dark:text-gray-100">
            Rick and Morty Characters
          </h1>
          <div className="absolute top-0 right-0">
            <ThemeToggle />
          </div>
        </header>
        <SearchBox
          value={query}
          onChange={handleQueryChange}
          suggestions={suggestions}
          onSelect={handleSelect}
        />
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && (
          <p role="alert" className="py-24 text-center text-red-600 dark:text-red-400">
            Failed to load characters.
          </p>
        )}
        {state.status === 'success' && shownCharacters.length === 0 && (
          <p className="py-24 text-center text-gray-600 dark:text-gray-400">No character with that name was found</p>
        )}
        {state.status === 'success' && shownCharacters.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {shownCharacters.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default App
