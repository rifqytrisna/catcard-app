import { describe, it, expect } from 'vitest';
import { addPulledCard, applyFusion } from './deckDuplicates';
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
    const result = addPulledCard([], pulled, 0);
    expect(result.owned).toHaveLength(1);
    expect(result.wasDuplicate).toBe(false);
    expect(result.fused).toBe(false);
    expect(result.capped).toBe(false);
    expect(result.copiesOwned).toBe(1);
  });

  it('adds a duplicate as a new copy with a unique id', () => {
    const owned = [pulled];
    const result = addPulledCard(owned, pulled, 0);
    expect(result.owned).toHaveLength(2);
    expect(result.wasDuplicate).toBe(true);
    expect(result.owned[1].id).not.toBe(result.owned[0].id);
    expect(result.owned[1].breedId).toBe('beng');
    expect(result.copiesOwned).toBe(2);
  });

  it('fuses into bonus power once the Tight Bond copy cap is reached', () => {
    const owned = [
      pulled,
      { ...pulled, id: 'cat-beng-copy-1' },
      { ...pulled, id: 'cat-beng-copy-2' },
    ];
    const result = addPulledCard(owned, pulled, 0);
    expect(result.owned).toHaveLength(3);
    expect(result.fused).toBe(true);
    expect(result.capped).toBe(false);
    expect(result.fusionLevel).toBe(1);
  });

  it('keeps fusing up to the max fusion level', () => {
    const owned = [
      pulled,
      { ...pulled, id: 'cat-beng-copy-1' },
      { ...pulled, id: 'cat-beng-copy-2' },
    ];
    const result = addPulledCard(owned, pulled, 4);
    expect(result.fused).toBe(true);
    expect(result.fusionLevel).toBe(5);
  });

  it('is fully capped once both the copy cap and fusion cap are reached', () => {
    const owned = [
      pulled,
      { ...pulled, id: 'cat-beng-copy-1' },
      { ...pulled, id: 'cat-beng-copy-2' },
    ];
    const result = addPulledCard(owned, pulled, 5);
    expect(result.owned).toHaveLength(3);
    expect(result.fused).toBe(false);
    expect(result.capped).toBe(true);
    expect(result.fusionLevel).toBe(5);
  });
});

describe('applyFusion', () => {
  it('leaves cards unchanged when their breed has no fusion level', () => {
    const result = applyFusion([pulled], {});
    expect(result[0].basePower).toBe(9);
    expect(result[0].fusionLevel).toBeUndefined();
  });

  it('boosts basePower and sets fusionLevel for a fused breed', () => {
    const result = applyFusion([pulled], { beng: 3 });
    expect(result[0].basePower).toBe(12);
    expect(result[0].fusionLevel).toBe(3);
  });

  it('applies the bonus to every owned copy of the fused breed', () => {
    const copy = { ...pulled, id: 'cat-beng-copy-1' };
    const result = applyFusion([pulled, copy], { beng: 2 });
    expect(result[0].basePower).toBe(11);
    expect(result[1].basePower).toBe(11);
  });
});
