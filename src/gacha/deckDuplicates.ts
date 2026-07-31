import type { CatCard } from '../types/game';
import {
  MAX_TIGHT_BOND_COPIES,
  MAX_FUSION_LEVEL,
  FUSION_POWER_PER_LEVEL,
} from '../engine/constants';

export interface PullResult {
  owned: CatCard[];
  wasDuplicate: boolean;
  fused: boolean;
  capped: boolean;
  copiesOwned: number;
  fusionLevel: number;
}

export function addPulledCard(
  owned: CatCard[],
  pulled: CatCard,
  currentFusionLevel: number
): PullResult {
  const existingCopies = owned.filter((c) => c.breedId === pulled.breedId).length;
  const wasDuplicate = existingCopies > 0;

  if (existingCopies < MAX_TIGHT_BOND_COPIES) {
    const newCopy: CatCard = { ...pulled, id: `${pulled.id}-copy-${existingCopies + 1}` };
    return {
      owned: [...owned, newCopy],
      wasDuplicate,
      fused: false,
      capped: false,
      copiesOwned: existingCopies + 1,
      fusionLevel: currentFusionLevel,
    };
  }

  if (currentFusionLevel < MAX_FUSION_LEVEL) {
    return {
      owned,
      wasDuplicate,
      fused: true,
      capped: false,
      copiesOwned: existingCopies,
      fusionLevel: currentFusionLevel + 1,
    };
  }

  return {
    owned,
    wasDuplicate,
    fused: false,
    capped: true,
    copiesOwned: existingCopies,
    fusionLevel: currentFusionLevel,
  };
}

export function applyFusion(cards: CatCard[], fusionLevels: Record<string, number>): CatCard[] {
  return cards.map((card) => {
    const level = fusionLevels[card.breedId] ?? 0;
    if (level === 0) return card;
    return {
      ...card,
      basePower: card.basePower + level * FUSION_POWER_PER_LEVEL,
      fusionLevel: level,
    };
  });
}
