import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchCharacters } from './api'
import { CharacterCard } from './components/CharacterCard'
import { CharacterDetails } from './components/CharacterDetails'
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
  // The opened character is kept here, not looked up in the results, so a new result list cannot close or reopen it.
  const [detailsCharacter, setDetailsCharacter] = useState<Character | null>(null)
  // The card button that opened the details; focus goes back to it when the modal closes.
  const detailsOpener = useRef<HTMLButtonElement | null>(null)
  const restoreFocus = useRef(false)
  const content = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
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

  const closeDetails = useCallback(() => {
    setDetailsCharacter(null)
    restoreFocus.current = true
  }, [])

  // Runs after the close is rendered, when the page is no longer inert and can take focus.
  useEffect(() => {
    if (detailsCharacter !== null || !restoreFocus.current) return
    restoreFocus.current = false
    const opener = detailsOpener.current
    detailsOpener.current = null
    // The opening card may be gone (new results); then focus the first card, or else the page heading.
    // Not the search field: its focus handler would open the suggestion list without a user action.
    const target =
      opener?.isConnected === true
        ? opener
        : content.current?.querySelector<HTMLElement>('article button') ?? heading.current
    target?.focus()
  }, [detailsCharacter])

  const characters = state.status === 'success' ? state.characters : []
  // Results of an older query (while the new search is debounced) are not offered as suggestions.
  const suggestions = state.status === 'success' && state.query === query ? characters : []
  const shownCharacters =
    selectedId === null ? characters : characters.filter((character) => character.id === selectedId)

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 dark:bg-gray-950">
      {/* While the details are open, the page behind them cannot take focus or clicks. */}
      <div ref={content} inert={detailsCharacter !== null} className="mx-auto max-w-7xl">
        <header className="relative mb-8">
          {/* tabIndex -1: focusable from code only, as the fallback focus target after the details close. */}
          <h1 ref={heading} tabIndex={-1} className="px-20 text-center outline-none text-3xl font-bold text-gray-900 dark:text-gray-100">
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
              <CharacterCard
                key={character.id}
                character={character}
                onOpen={(opener) => {
                  detailsOpener.current = opener
                  setDetailsCharacter(character)
                }}
              />
            ))}
          </div>
        )}
      </div>
      {detailsCharacter && <CharacterDetails character={detailsCharacter} onClose={closeDetails} />}
    </main>
  )
}

export default App
