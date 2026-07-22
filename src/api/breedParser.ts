import type { CatCard, Row } from '../types/game';
import { deriveRarity } from '../engine/rarity';

export interface RawBreed {
  id: string;
  name: string;
  energy_level: number;
  intelligence: number;
  grooming: number;
  indoor: number;
  reference_image_id?: string;
  description?: string;
}

const IMAGE_BASE_URL = 'https://cdn2.thecatapi.com/images';
const MAX_DESCRIPTION_LENGTH = 80;

export function truncateDescription(
  description: string,
  maxLength = MAX_DESCRIPTION_LENGTH
): string {
  if (description.length <= maxLength) return description;
  const cut = description.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return `${trimmed}…`;
}

export function parseBreedToCard(breed: RawBreed): CatCard {
  const basePower = breed.energy_level + breed.intelligence;
  const row: Row = breed.indoor === 1 ? 'indoor' : 'outdoor';
  return {
    id: `cat-${breed.id}`,
    breedId: breed.id,
    name: breed.name,
    imageUrl: breed.reference_image_id ? `${IMAGE_BASE_URL}/${breed.reference_image_id}.jpg` : '',
    basePower,
    speed: breed.grooming,
    row,
    rarity: deriveRarity(basePower),
    description: truncateDescription(breed.description ?? ''),
  };
}
