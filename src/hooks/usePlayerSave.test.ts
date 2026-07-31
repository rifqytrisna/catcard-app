import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { usePlayerSave } from './usePlayerSave';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';

beforeEach(() => {
  localStorage.clear();
});

describe('usePlayerSave', () => {
  it('loads a fresh save on first mount', () => {
    const { result } = renderHook(() => usePlayerSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS));
    expect(result.current.save.coins).toBe(0);
  });

  it('addCoins increases the coin balance and persists it', () => {
    const { result, rerender } = renderHook(() =>
      usePlayerSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS)
    );
    act(() => result.current.addCoins(30));
    expect(result.current.save.coins).toBe(30);
    rerender();
    const { result: reloaded } = renderHook(() =>
      usePlayerSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS)
    );
    expect(reloaded.current.save.coins).toBe(30);
  });

  it('addPulledCardToOwned adds a card to the owned list', () => {
    const { result } = renderHook(() => usePlayerSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS));
    const before = result.current.save.ownedCards.length;
    act(() => result.current.addPulledCardToOwned(MOCK_BREEDS[6]));
    expect(result.current.save.ownedCards.length).toBe(before + 1);
  });

  it('addPulledCardToOwned returns the pull result', () => {
    const { result } = renderHook(() => usePlayerSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS));
    let pullResult;
    act(() => {
      pullResult = result.current.addPulledCardToOwned(MOCK_BREEDS[6]);
    });
    expect(pullResult).toMatchObject({ wasDuplicate: false, fused: false, capped: false });
  });

  it('fuses and boosts basePower once a breed is pulled past the Tight Bond cap', () => {
    const { result } = renderHook(() => usePlayerSave(MOCK_BREEDS.slice(0, 5), SPECIAL_CARDS));
    const breed = MOCK_BREEDS[0];

    // Fresh save already owns 1 copy of breed; pull 2 more to reach the cap of 3.
    // Each pull runs in its own act() to mirror real usage (one pull per click,
    // with a re-render in between) — addPulledCardToOwned reads the current-render
    // `rawSave` closure, so back-to-back calls within a single act() (no render in
    // between) would both compute off the same stale snapshot.
    act(() => {
      result.current.addPulledCardToOwned(breed);
    });
    act(() => {
      result.current.addPulledCardToOwned(breed);
    });
    const before = result.current.save.ownedCards.find(
      (c) => c.breedId === breed.breedId
    )!.basePower;

    let pullResult;
    act(() => {
      pullResult = result.current.addPulledCardToOwned(breed);
    });

    expect(pullResult).toMatchObject({ fused: true, fusionLevel: 1 });
    const afterPowers = result.current.save.ownedCards
      .filter((c) => c.breedId === breed.breedId)
      .map((c) => c.basePower);
    expect(afterPowers.every((power) => power === before + 1)).toBe(true);
  });
});
