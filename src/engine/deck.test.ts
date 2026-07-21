import { describe, it, expect } from 'vitest';
import { shuffle, buildDeck, validateDeck, drawCards, buildStarterSpecialCards } from './deck';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';
import { makeUnitPool, makeSpecialPool } from '../test/deckFixtures';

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

describe('validateDeck', () => {
  it('rejects a deck below the minimum', () => {
    const result = validateDeck(makeUnitPool(19), []);
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/min 20/);
  });

  it('accepts a deck at the minimum', () => {
    expect(validateDeck(makeUnitPool(20), []).valid).toBe(true);
  });

  it('accepts a deck at the maximum', () => {
    expect(validateDeck(makeUnitPool(30), []).valid).toBe(true);
  });

  it('rejects a deck above the maximum', () => {
    const result = validateDeck(makeUnitPool(31), []);
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/max 30/);
  });

  it('accepts exactly 10 specials', () => {
    expect(validateDeck(makeUnitPool(15), makeSpecialPool(10)).valid).toBe(true);
  });

  it('rejects more than 10 specials', () => {
    const result = validateDeck(makeUnitPool(15), makeSpecialPool(11));
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/special/i);
  });
});

describe('buildDeck', () => {
  it('concatenates units and specials for a valid deck', () => {
    const deck = buildDeck(makeUnitPool(20), makeSpecialPool(5));
    expect(deck).toHaveLength(25);
  });

  it('throws when the deck is too small', () => {
    expect(() => buildDeck(makeUnitPool(10), [])).toThrow(/min 20/);
  });

  it('throws when the deck is too large', () => {
    expect(() => buildDeck(makeUnitPool(25), makeSpecialPool(6))).toThrow(/max 30/);
  });

  it('throws when there are too many specials', () => {
    expect(() => buildDeck(makeUnitPool(15), makeSpecialPool(11))).toThrow(/special/i);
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
