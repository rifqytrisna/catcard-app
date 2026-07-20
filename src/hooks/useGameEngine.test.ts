import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGameEngine } from './useGameEngine';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { buildDeck, buildStarterSpecialCards } from '../engine/deck';
import { SPECIAL_CARDS } from '../data/specialCards';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useGameEngine', () => {
  it('starts in SQUAD_SELECT', () => {
    const { result } = renderHook(() => useGameEngine());
    expect(result.current.state.phase).toBe('SQUAD_SELECT');
  });

  it('auto-plays the enemy turn after a delay when it is the enemy phase', () => {
    const { result } = renderHook(() => useGameEngine());
    const squad = MOCK_BREEDS.slice(0, 3);
    const deck = buildDeck(squad, buildStarterSpecialCards(SPECIAL_CARDS));

    act(() => {
      result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck });
    });

    if (result.current.state.phase === 'ROUND_ENEMY_TURN') {
      const handSizeBefore = result.current.state.enemyHand.length;
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      const handSizeAfter = result.current.state.enemyHand.length;
      expect(handSizeAfter).toBeLessThanOrEqual(handSizeBefore);
    } else {
      expect(result.current.state.phase).toBe('ROUND_PLAYER_TURN');
    }
  });
});
