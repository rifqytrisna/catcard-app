import type { CatCard, Row } from '../types/game';
import { OUTDOOR_POWER_BONUS, INDOOR_RESIST_FACTOR, MAX_TIGHT_BOND_COPIES } from './constants';

export interface PlacedCard {
  card: CatCard;
  row: Row;
  shielded: boolean;
  reduction: number;
  boost: number;
}

export interface SideBoard {
  indoor: PlacedCard[];
  outdoor: PlacedCard[];
}

export function tightBondCount(card: CatCard, board: PlacedCard[]): number {
  const count = board.filter((p) => p.card.breedId === card.breedId).length;
  return Math.min(count, MAX_TIGHT_BOND_COPIES);
}

export function effectivePower(placed: PlacedCard, board: PlacedCard[]): number {
  const bondMultiplier = tightBondCount(placed.card, board);
  let power = placed.card.basePower * bondMultiplier;
  if (placed.row === 'outdoor') {
    power += OUTDOOR_POWER_BONUS;
  }
  const appliedReduction = placed.shielded
    ? 0
    : placed.row === 'indoor'
      ? placed.reduction * INDOOR_RESIST_FACTOR
      : placed.reduction;
  power = power - appliedReduction + placed.boost;
  return Math.max(0, Math.round(power));
}

export function totalRowPower(cards: PlacedCard[], board: PlacedCard[]): number {
  return cards.reduce((sum, p) => sum + effectivePower(p, board), 0);
}
