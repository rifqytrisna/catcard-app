import type { CatCard, SpecialCard, DeckCard } from '../types/game';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';
import { buildDeck } from '../engine/deck';

// `count` unit-card instances with unique ids by cycling MOCK_BREEDS.
export function makeUnitPool(count: number): CatCard[] {
  return Array.from({ length: count }, (_, i) => {
    const base = MOCK_BREEDS[i % MOCK_BREEDS.length];
    return { ...base, id: `${base.id}-test-${i}` };
  });
}

// `count` special-card instances with unique ids by cycling SPECIAL_CARDS.
export function makeSpecialPool(count: number): SpecialCard[] {
  return Array.from({ length: count }, (_, i) => {
    const base = SPECIAL_CARDS[i % SPECIAL_CARDS.length];
    return { ...base, id: `${base.id}-test-${i}` };
  });
}

// A valid deck: 20 units + 5 specials = 25 cards.
export function buildValidTestDeck(): { squad: CatCard[]; deck: DeckCard[] } {
  const squad = makeUnitPool(20);
  const specials = makeSpecialPool(5);
  return { squad, deck: buildDeck(squad, specials) };
}
