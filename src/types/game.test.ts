import { describe, it, expect } from 'vitest';
import { isCatCard, type CatCard, type SpecialCard } from './game';

describe('isCatCard', () => {
  it('returns true for a CatCard', () => {
    const card: CatCard = {
      id: 'c1',
      breedId: 'pers',
      name: 'Persia',
      imageUrl: '',
      basePower: 4,
      speed: 3,
      row: 'indoor',
      rarity: 'common',
      description: 'A calm, affectionate breed.',
    };
    expect(isCatCard(card)).toBe(true);
  });

  it('returns false for a SpecialCard', () => {
    const card: SpecialCard = {
      id: 's1',
      name: 'Cakar Maut',
      type: 'attack',
      value: 3,
      description: 'Reduce enemy power',
    };
    expect(isCatCard(card)).toBe(false);
  });
});
