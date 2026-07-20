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
}

const IMAGE_BASE_URL = 'https://cdn2.thecatapi.com/images';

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
  };
}
