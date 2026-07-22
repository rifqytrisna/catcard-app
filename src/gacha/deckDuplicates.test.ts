import { describe, it, expect } from 'vitest';
import { addPulledCard } from './deckDuplicates';
import type { CatCard } from '../types/game';

const pulled: CatCard = {
  id: 'cat-beng',
  breedId: 'beng',
  name: 'Bengal',
  imageUrl: '',
  basePower: 9,
  speed: 5,
  row: 'outdoor',
  rarity: 'legendary',
  description: 'An active, intelligent breed that demands a lot of interaction.',
};

describe('addPulledCard', () => {
  it('adds a fresh pull with wasDuplicate false', () => {
    const result = addPulledCard([], pulled);
    expect(result.owned).toHaveLength(1);
    expect(result.wasDuplicate).toBe(false);
    expect(result.capped).toBe(false);
  });

  it('adds a duplicate as a new copy with a unique id', () => {
    const owned = [pulled];
    const result = addPulledCard(owned, pulled);
    expect(result.owned).toHaveLength(2);
    expect(result.wasDuplicate).toBe(true);
    expect(result.owned[1].id).not.toBe(result.owned[0].id);
    expect(result.owned[1].breedId).toBe('beng');
  });

  it('refuses to add beyond the Tight Bond copy cap', () => {
    const owned = [
      pulled,
      { ...pulled, id: 'cat-beng-copy-1' },
      { ...pulled, id: 'cat-beng-copy-2' },
    ];
    const result = addPulledCard(owned, pulled);
    expect(result.owned).toHaveLength(3);
    expect(result.capped).toBe(true);
  });
});
