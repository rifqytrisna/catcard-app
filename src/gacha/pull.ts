import type { CatCard, Rarity } from '../types/game';

const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 50,
  uncommon: 30,
  epic: 15,
  legendary: 5,
};

export function pullRandomCard(pool: CatCard[], rng: () => number = Math.random): CatCard {
  if (pool.length === 0) {
    throw new Error('Cannot pull from an empty card pool');
  }
  const weighted = pool.flatMap((card) => Array(RARITY_WEIGHTS[card.rarity]).fill(card));
  const index = Math.min(weighted.length - 1, Math.floor(rng() * weighted.length));
  return weighted[index];
}
