import { describe, it, expect } from 'vitest';
import { buildStarterSpecialCards } from './deckFixtures';
import { SPECIAL_CARDS } from '../data/specialCards';

describe('buildStarterSpecialCards', () => {
  it('creates the requested number of copies per base card with unique ids', () => {
    const cards = buildStarterSpecialCards(SPECIAL_CARDS, 3);
    const expectedLength = SPECIAL_CARDS.length * 3;
    expect(cards).toHaveLength(expectedLength);
    expect(new Set(cards.map((c) => c.id)).size).toBe(expectedLength);
  });
});
