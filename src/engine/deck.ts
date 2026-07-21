import type { CatCard, SpecialCard, DeckCard } from '../types/game';
import { MIN_DECK_SIZE, MAX_DECK_SIZE, MAX_SPECIAL_CARDS } from './constants';

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function validateDeck(
  units: CatCard[],
  specials: SpecialCard[]
): { valid: boolean; reason?: string } {
  const total = units.length + specials.length;
  if (total < MIN_DECK_SIZE) {
    return {
      valid: false,
      reason: `Need ${MIN_DECK_SIZE - total} more card(s) (min ${MIN_DECK_SIZE})`,
    };
  }
  if (total > MAX_DECK_SIZE) {
    return { valid: false, reason: `Too many cards (max ${MAX_DECK_SIZE})` };
  }
  if (specials.length > MAX_SPECIAL_CARDS) {
    return { valid: false, reason: `Too many special cards (max ${MAX_SPECIAL_CARDS})` };
  }
  return { valid: true };
}

export function buildDeck(units: CatCard[], specials: SpecialCard[]): DeckCard[] {
  const result = validateDeck(units, specials);
  if (!result.valid) {
    throw new Error(result.reason);
  }
  return [...units, ...specials];
}

export function drawCards(
  deck: DeckCard[],
  count: number
): { drawn: DeckCard[]; remaining: DeckCard[] } {
  return { drawn: deck.slice(0, count), remaining: deck.slice(count) };
}

export function buildStarterSpecialCards(
  specials: SpecialCard[],
  copiesPerCard = 3
): SpecialCard[] {
  return specials.flatMap((base) =>
    Array.from({ length: copiesPerCard }, (_, i) => ({ ...base, id: `${base.id}-${i + 1}` }))
  );
}
