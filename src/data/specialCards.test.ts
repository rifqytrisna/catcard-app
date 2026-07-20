import { describe, it, expect } from 'vitest';
import { SPECIAL_CARDS } from './specialCards';
import type { SpecialCardType } from '../types/game';

describe('SPECIAL_CARDS', () => {
  it('has exactly 4 cards', () => {
    expect(SPECIAL_CARDS).toHaveLength(4);
  });

  it('covers all 4 special card types exactly once', () => {
    const types = SPECIAL_CARDS.map((c) => c.type).sort();
    const expected: SpecialCardType[] = [
      'attack',
      'debuff',
      'defend',
      'heal',
    ].sort() as SpecialCardType[];
    expect(types).toEqual(expected);
  });

  it('has unique ids', () => {
    const ids = new Set(SPECIAL_CARDS.map((c) => c.id));
    expect(ids.size).toBe(4);
  });
});
