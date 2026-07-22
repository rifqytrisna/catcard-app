import { describe, it, expect } from 'vitest';
import { MOCK_BREEDS } from './mockBreeds';

describe('MOCK_BREEDS', () => {
  it('has exactly 10 cards', () => {
    expect(MOCK_BREEDS).toHaveLength(10);
  });

  it('has unique ids', () => {
    const ids = new Set(MOCK_BREEDS.map((c) => c.id));
    expect(ids.size).toBe(10);
  });

  it('includes at least one indoor and one outdoor card', () => {
    expect(MOCK_BREEDS.some((c) => c.row === 'indoor')).toBe(true);
    expect(MOCK_BREEDS.some((c) => c.row === 'outdoor')).toBe(true);
  });

  it('gives every card a positive basePower and speed', () => {
    for (const card of MOCK_BREEDS) {
      expect(card.basePower).toBeGreaterThan(0);
      expect(card.speed).toBeGreaterThan(0);
    }
  });

  it('gives every card a non-empty description', () => {
    for (const card of MOCK_BREEDS) {
      expect(card.description).toBeTruthy();
    }
  });
});
