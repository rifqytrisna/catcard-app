import type { DeckCard } from '../types/game';
import { isCatCard } from '../types/game';

const SAFE_LEAD_MARGIN = 3;

export type EnemyDecision = { action: 'play'; card: DeckCard } | { action: 'pass' };

export function decideEnemyAction(
  hand: DeckCard[],
  enemyPower: number,
  playerPower: number
): EnemyDecision {
  if (hand.length === 0) return { action: 'pass' };
  const lead = enemyPower - playerPower;
  if (lead >= SAFE_LEAD_MARGIN) return { action: 'pass' };
  const catCards = hand.filter(isCatCard).sort((a, b) => b.basePower - a.basePower);
  if (catCards.length > 0) return { action: 'play', card: catCards[0] };
  return { action: 'play', card: hand[0] };
}
