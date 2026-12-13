import { useImageRetry } from "../hooks/useImageRetry";
import type { Character } from "../types";

interface CharacterCardProps {
  character: Character;
}

export function CharacterCard({ character }: CharacterCardProps) {
  const image = useImageRetry(character.image);

  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-md transition hover:shadow-lg dark:bg-gray-800 dark:shadow-green-500/20 dark:hover:shadow-green-400/40">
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
        {character.name}
      </h2>
    </article>
  );
}
