import { useImageRetry } from "../hooks/useImageRetry";
import type { Character } from "../types";

interface CharacterCardProps {
  character: Character;
  onOpen: (opener: HTMLButtonElement) => void;
}

export function CharacterCard({ character, onOpen }: CharacterCardProps) {
  const image = useImageRetry(character.image);

  return (
    <article className="relative cursor-pointer overflow-hidden rounded-xl bg-white shadow-md transition hover:shadow-lg has-focus-visible:ring-2 has-focus-visible:ring-gray-500 dark:bg-gray-800 dark:shadow-green-500/20 dark:hover:shadow-green-400/40 dark:has-focus-visible:ring-green-400">
      <img
        src={image.src}
        onError={image.onError}
        alt={character.name}
        width={300}
        height={300}
        loading="lazy"
        className="aspect-square w-full object-cover"
      />
      <h2 className="p-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
        {/* The ::after overlay stretches the button over the whole card, so a click anywhere opens the details. */}
        <button
          type="button"
          onClick={(event) => onOpen(event.currentTarget)}
          className="cursor-pointer text-left outline-none after:absolute after:inset-0"
        >
          {character.name}
        </button>
      </h2>
    </article>
  );
}
