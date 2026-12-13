import { useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from 'react'
import { useImageRetry } from '../hooks/useImageRetry'
import type { Character } from '../types'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface CharacterDetailsProps {
  character: Character
  onClose: () => void
}

/** Returns the text to show, or null when the value is missing or empty (the row is then hidden). */
function displayValue(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  if (text === '') return null
  if (text.toLowerCase() === 'unknown') return 'Unknown'
  return text
}

function episodesText(episode: unknown): string | null {
  if (!Array.isArray(episode) || episode.length === 0) return null
  return episode.length === 1 ? '1 episode' : `${episode.length} episodes`
}

export function CharacterDetails({ character, onClose }: CharacterDetailsProps) {
  const titleId = useId()
  const closeButton = useRef<HTMLButtonElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const image = useImageRetry(character.image)
  // The API data is typed, but a field may still be missing: read it defensively.
  const data = character as Partial<Character>

  const rows: [string, string | null][] = [
    ['Status', displayValue(data.status)],
    ['Species', displayValue(data.species)],
    ['Type', displayValue(data.type)],
    ['Gender', displayValue(data.gender)],
    ['Origin', displayValue(data.origin?.name)],
    ['Last known location', displayValue(data.location?.name)],
    ['Episodes', episodesText(data.episode)],
  ]
  const shownRows = rows.filter((row): row is [string, string] => row[1] !== null)

  // Runs once on open: move focus into the modal and stop the page behind it from scrolling.
  useEffect(() => {
    closeButton.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // A drag from the panel to the backdrop (for example, a text selection) also ends with a click on the backdrop,
  // so the modal closes only when the press started on the backdrop too.
  // A press with detail > 1 is the second press of a double-click whose first click opened the modal: ignore it.
  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    pressStartedOnBackdrop.current = event.target === event.currentTarget && event.detail <= 1
  }

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    const startedOnBackdrop = pressStartedOnBackdrop.current
    pressStartedOnBackdrop.current = false
    if (startedOnBackdrop && event.target === event.currentTarget) onClose()
  }

  // The page behind is inert, but Tab could still leave for the browser UI: keep it cycling inside the dialog.
  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') return
    const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)]
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const index = focusable.indexOf(document.activeElement as HTMLElement)
    event.preventDefault()
    if (event.shiftKey) {
      ;(index <= 0 ? last : focusable[index - 1]).focus()
    } else {
      ;(index < 0 || index === focusable.length - 1 ? first : focusable[index + 1]).focus()
    }
  }

  return (
    <div
      data-testid="dialog-backdrop"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleDialogKeyDown}
        className="relative max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-800 dark:shadow-green-500/20"
      >
        <button
          ref={closeButton}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-white/80 text-2xl leading-none text-gray-900 shadow outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-gray-500 dark:bg-gray-900/80 dark:text-gray-100 dark:hover:bg-gray-900 dark:focus-visible:ring-gray-300"
        >
          <span aria-hidden="true">×</span>
        </button>
        <img
          src={image.src}
          onError={image.onError}
          alt={character.name}
          width={300}
          height={300}
          className="aspect-square w-full object-cover"
        />
        <div className="p-6">
          <h2 id={titleId} className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">
            {character.name}
          </h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            {shownRows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
                <dd className="text-gray-900 dark:text-gray-100">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}
