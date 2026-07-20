import type { Rarity } from '../types/game';

export function deriveRarity(basePower: number): Rarity {
  if (basePower >= 9) return 'legendary';
  if (basePower >= 7) return 'epic';
  if (basePower >= 5) return 'uncommon';
  return 'common';
}
