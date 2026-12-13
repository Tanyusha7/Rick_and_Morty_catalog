import { useState } from "react";
import type { Character } from "../types";

const PLACEHOLDER_IMAGE = "/placeholder.svg";

interface CharacterCardProps {
  character: Character;
}

export function CharacterCard({ character }: CharacterCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-md transition hover:shadow-lg">
      <img
        src={imageFailed ? PLACEHOLDER_IMAGE : character.image}
        onError={() => setImageFailed(true)}
        alt={character.name}
        width={300}
        height={300}
        loading="lazy"
        className="aspect-square w-full object-cover"
      />
      <h2 className="p-4 text-lg font-semibold text-gray-900">
        {character.name}
      </h2>
    </article>
  );
}
