import { describe, it, expect } from 'vitest';
import { SPECIAL_CARDS } from './specialCards';
import type { SpecialCardType } from '../types/game';

describe('SPECIAL_CARDS', () => {
  it('has exactly 19 cards', () => {
    expect(SPECIAL_CARDS).toHaveLength(19);
  });

  it('covers all 12 special card types at least once', () => {
    const types = new Set(SPECIAL_CARDS.map((c) => c.type));
    const expected: SpecialCardType[] = [
      'attack',
      'defend',
      'heal',
      'debuff',
      'stun',
      'draw',
      'unshield',
      'discard',
      'rally',
      'curse',
      'cleanse',
      'purge',
    ];
    for (const type of expected) {
      expect(types.has(type)).toBe(true);
    }
  });

  it('has unique ids', () => {
    const ids = new Set(SPECIAL_CARDS.map((c) => c.id));
    expect(ids.size).toBe(19);
  });
});
