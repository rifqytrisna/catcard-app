import { describe, it, expect } from 'vitest';
import { deriveRarity } from './rarity';

describe('deriveRarity', () => {
  it('classifies power 2-4 as common', () => {
    expect(deriveRarity(2)).toBe('common');
    expect(deriveRarity(4)).toBe('common');
  });

  it('classifies power 5-6 as uncommon', () => {
    expect(deriveRarity(5)).toBe('uncommon');
    expect(deriveRarity(6)).toBe('uncommon');
  });

  it('classifies power 7-8 as epic', () => {
    expect(deriveRarity(7)).toBe('epic');
    expect(deriveRarity(8)).toBe('epic');
  });

  it('classifies power 9-10 as legendary', () => {
    expect(deriveRarity(9)).toBe('legendary');
    expect(deriveRarity(10)).toBe('legendary');
  });
});
