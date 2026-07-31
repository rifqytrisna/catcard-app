import { describe, it, expect, beforeEach } from 'vitest';
import { createFreshSave, loadSave, persistSave } from './playerSave';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';

beforeEach(() => {
  localStorage.clear();
});

describe('createFreshSave', () => {
  it('builds a starter save with 0 coins, an empty deck, and no fusion levels', () => {
    const save = createFreshSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(save.coins).toBe(0);
    expect(save.squad).toHaveLength(0);
    expect(save.deckCardIds).toHaveLength(0);
    expect(save.ownedCards).toHaveLength(5);
    expect(save.fusionLevels).toEqual({});
  });
});

describe('loadSave', () => {
  it('returns a fresh save when nothing is stored', () => {
    const save = loadSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(save.coins).toBe(0);
  });

  it('round-trips a persisted save', () => {
    const original = createFreshSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    const withCoins = { ...original, coins: 42 };
    persistSave(withCoins);
    const loaded = loadSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(loaded.coins).toBe(42);
  });

  it('falls back to a fresh save on corrupted JSON', () => {
    localStorage.setItem('catcard-save-v1', '{not valid json');
    const save = loadSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(save.coins).toBe(0);
  });

  it('falls back to a fresh save on a malformed but valid-JSON shape', () => {
    localStorage.setItem('catcard-save-v1', JSON.stringify({ unrelated: true }));
    const save = loadSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(save.coins).toBe(0);
  });

  it('backfills an empty fusionLevels map for a save persisted before Fusion existed', () => {
    const original = createFreshSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    const withoutFusionLevels: Record<string, unknown> = { ...original };
    delete withoutFusionLevels.fusionLevels;
    localStorage.setItem('catcard-save-v1', JSON.stringify(withoutFusionLevels));

    const loaded = loadSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(loaded.fusionLevels).toEqual({});
    expect(loaded.ownedCards).toHaveLength(5);
    expect(loaded.coins).toBe(0);
  });

  it('round-trips a persisted fusionLevels map', () => {
    const original = createFreshSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    const withFusion = { ...original, fusionLevels: { beng: 3 } };
    persistSave(withFusion);
    const loaded = loadSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS);
    expect(loaded.fusionLevels).toEqual({ beng: 3 });
  });
});
