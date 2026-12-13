import { useId, useState, type KeyboardEvent } from 'react'
import { useImageRetry } from '../hooks/useImageRetry'
import type { Character } from '../types'

function SuggestionAvatar({ image }: { image: string }) {
  const { src, onError } = useImageRetry(image)
  return <img src={src} onError={onError} alt="" width={32} height={32} className="size-8 rounded-full" />
}

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  suggestions: Character[]
  onSelect: (character: Character) => void
}

export function SearchBox({ value, onChange, suggestions, onSelect }: SearchBoxProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listboxId = `${id}-listbox`
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const expanded = open && value.trim() !== '' && suggestions.length > 0
  const activeOption = expanded && activeIndex >= 0 && activeIndex < suggestions.length ? activeIndex : -1

  function select(character: Character) {
    onSelect(character)
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      // A type="search" input clears itself on Escape; while the list is open, Escape only closes it.
      if (expanded) event.preventDefault()
      setOpen(false)
      setActiveIndex(-1)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!expanded) {
        setOpen(true)
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (activeOption < 0) {
        setActiveIndex(step === 1 ? 0 : suggestions.length - 1)
      } else {
        setActiveIndex((activeOption + step + suggestions.length) % suggestions.length)
      }
      return
    }
    if (event.key === 'Enter' && activeOption >= 0) {
      event.preventDefault()
      select(suggestions[activeOption])
    }
  }

  return (
    <div className="relative mx-auto mb-8 max-w-md">
      <label htmlFor={inputId} className="sr-only">
        Search by name
      </label>
      <input
        id={inputId}
        type="search"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listboxId}
        aria-activedescendant={activeOption >= 0 ? `${listboxId}-${activeOption}` : undefined}
        placeholder="Search by name…"
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 shadow-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-400 dark:focus:border-gray-400 dark:focus:ring-gray-600"
      />
      {expanded && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Matching characters"
          className="absolute z-10 mt-2 max-h-80 w-full overflow-y-auto rounded-xl bg-white py-1 shadow-lg dark:bg-gray-800"
        >
          {suggestions.map((character, index) => (
            <li
              key={character.id}
              id={`${listboxId}-${index}`}
              role="option"
              aria-selected={index === activeOption}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(character)}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2 text-gray-900 dark:text-gray-100 ${
                index === activeOption ? 'bg-gray-100 dark:bg-gray-700' : ''
              }`}
            >
              <SuggestionAvatar image={character.image} />
              <span>{character.name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
