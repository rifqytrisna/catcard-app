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
});
