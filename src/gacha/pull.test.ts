import { describe, it, expect } from 'vitest';
import { pullRandomCard } from './pull';
import type { CatCard } from '../types/game';

const common: CatCard = {
  id: 'c1',
  breedId: 'c1',
  name: 'Common Cat',
  imageUrl: '',
  basePower: 3,
  speed: 2,
  row: 'indoor',
  rarity: 'common',
  description: 'An ordinary house cat.',
};
const legendary: CatCard = {
  id: 'l1',
  breedId: 'l1',
  name: 'Legendary Cat',
  imageUrl: '',
  basePower: 9,
  speed: 5,
  row: 'outdoor',
  rarity: 'legendary',
  description: 'A rare and powerful breed.',
};

describe('pullRandomCard', () => {
  it('throws on an empty pool', () => {
    expect(() => pullRandomCard([])).toThrow('Cannot pull from an empty card pool');
  });

  it('picks the first weighted entry when rng returns 0', () => {
    expect(pullRandomCard([common, legendary], () => 0)).toBe(common);
  });

  it('picks the last weighted entry when rng returns just under 1', () => {
    expect(pullRandomCard([common, legendary], () => 0.999999)).toBe(legendary);
  });

  it('weights common far more heavily than legendary', () => {
    // common has weight 50, legendary weight 5 -> common occupies indices 0-49 of 55
    expect(pullRandomCard([common, legendary], () => 49 / 55)).toBe(common);
    expect(pullRandomCard([common, legendary], () => 50 / 55)).toBe(legendary);
  });
});
