import type { CatCard, SpecialCard, DeckCard } from '../types/game';
import { MIN_DECK_SIZE, MAX_DECK_SIZE } from './constants';

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildDeck(squad: CatCard[], specials: SpecialCard[]): DeckCard[] {
  const deck: DeckCard[] = [...squad, ...specials];
  if (deck.length < MIN_DECK_SIZE) {
    throw new Error(`Deck must have at least ${MIN_DECK_SIZE} cards, got ${deck.length}`);
  }
  if (deck.length > MAX_DECK_SIZE) {
    throw new Error(`Deck must have at most ${MAX_DECK_SIZE} cards, got ${deck.length}`);
  }
  return deck;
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
