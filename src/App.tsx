import { useEffect, useState } from 'react'
import { fetchCharacters } from './api'
import { CharacterCard } from './components/CharacterCard'
import { Loader } from './components/Loader'
import type { Character } from './types'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; characters: Character[] }

function App() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchCharacters(controller.signal)
      .then((characters) => setState({ status: 'success', characters }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error(error)
        setState({ status: 'error' })
      })
    return () => controller.abort()
  }, [])

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-center text-3xl font-bold text-gray-900">
          Rick and Morty Characters
        </h1>
        {state.status === 'loading' && <Loader />}
        {state.status === 'error' && (
          <p role="alert" className="py-24 text-center text-red-600">
            Failed to load characters.
          </p>
        )}
        {state.status === 'success' && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {state.characters.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default App
