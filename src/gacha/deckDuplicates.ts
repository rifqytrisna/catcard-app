import type { CatCard } from '../types/game';
import { MAX_TIGHT_BOND_COPIES } from '../engine/constants';

export function addPulledCard(
  owned: CatCard[],
  pulled: CatCard
): { owned: CatCard[]; wasDuplicate: boolean; capped: boolean } {
  const existingCopies = owned.filter((c) => c.breedId === pulled.breedId);
  const wasDuplicate = existingCopies.length > 0;
  if (existingCopies.length >= MAX_TIGHT_BOND_COPIES) {
    return { owned, wasDuplicate, capped: true };
  }
  const newCopy: CatCard = { ...pulled, id: `${pulled.id}-copy-${existingCopies.length + 1}` };
  return { owned: [...owned, newCopy], wasDuplicate, capped: false };
}
