import { describe, it, expect } from 'vitest';
import { shuffle, buildDeck, drawCards, buildStarterSpecialCards } from './deck';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('shuffle', () => {
  it('preserves all elements (order may change)', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input, mulberry32(42));
    expect(result.sort()).toEqual(input.sort());
  });

  it('does not mutate the input array', () => {
    const input = [1, 2, 3];
    shuffle(input, mulberry32(1));
    expect(input).toEqual([1, 2, 3]);
  });
});

describe('buildDeck', () => {
  const starterSpecials = buildStarterSpecialCards(SPECIAL_CARDS);

  it('combines squad and specials when within range', () => {
    const squad = MOCK_BREEDS.slice(0, 3);
    const deck = buildDeck(squad, starterSpecials);
    expect(deck).toHaveLength(15);
  });

  it('throws when the deck is too small', () => {
    expect(() => buildDeck(MOCK_BREEDS.slice(0, 1), [])).toThrow(/at least 15/);
  });

  it('throws when the deck is too large', () => {
    const tooManySpecials = buildStarterSpecialCards(SPECIAL_CARDS, 10);
    expect(() => buildDeck(MOCK_BREEDS.slice(0, 3), tooManySpecials)).toThrow(/at most 25/);
  });
});

describe('drawCards', () => {
  it('splits the deck into drawn and remaining', () => {
    const deck = MOCK_BREEDS.slice(0, 5);
    const { drawn, remaining } = drawCards(deck, 2);
    expect(drawn).toHaveLength(2);
    expect(remaining).toHaveLength(3);
  });

  it('draws everything available when count exceeds deck size', () => {
    const deck = MOCK_BREEDS.slice(0, 2);
    const { drawn, remaining } = drawCards(deck, 5);
    expect(drawn).toHaveLength(2);
    expect(remaining).toHaveLength(0);
  });
});

describe('buildStarterSpecialCards', () => {
  it('creates the requested number of copies per base card with unique ids', () => {
    const cards = buildStarterSpecialCards(SPECIAL_CARDS, 3);
    expect(cards).toHaveLength(12);
    expect(new Set(cards.map((c) => c.id)).size).toBe(12);
  });
});
