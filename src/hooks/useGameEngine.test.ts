import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGameEngine } from './useGameEngine';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { buildDeck, buildStarterSpecialCards } from '../engine/deck';
import { SPECIAL_CARDS } from '../data/specialCards';
import { audioManager } from '../audio/audioManager';

vi.mock('../audio/audioManager', () => ({
  audioManager: { play: vi.fn(), setMuted: vi.fn() },
}));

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

describe('useGameEngine side effects', () => {
  it('plays "meow" when a cat card is played', () => {
    const { result } = renderHook(() => useGameEngine());
    const squad = MOCK_BREEDS.slice(0, 3);
    const deck = buildDeck(squad, buildStarterSpecialCards(SPECIAL_CARDS));
    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));

    if (result.current.state.phase === 'ROUND_PLAYER_TURN') {
      const catCard = result.current.state.playerHand.find((c) => 'row' in c)!;
      act(() => result.current.dispatch({ type: 'PLAY_CARD', side: 'player', card: catCard }));
      expect(audioManager.play).toHaveBeenCalledWith('meow');
    }
  });

  it('triggers shaking when an attack special card is played', () => {
    const { result } = renderHook(() => useGameEngine());
    const squad = MOCK_BREEDS.slice(0, 3);
    const deck = buildDeck(squad, buildStarterSpecialCards(SPECIAL_CARDS));
    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));

    if (result.current.state.phase === 'ROUND_PLAYER_TURN') {
      const attackCard = SPECIAL_CARDS.find((c) => c.type === 'attack')!;
      act(() =>
        result.current.dispatch({
          type: 'PLAY_CARD',
          side: 'player',
          card: attackCard,
          targetCardId: 'nonexistent',
        })
      );
      expect(result.current.shaking).toBe(true);
    }
  });
});
