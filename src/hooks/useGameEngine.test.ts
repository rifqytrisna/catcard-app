import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGameEngine } from './useGameEngine';
import { SPECIAL_CARDS } from '../data/specialCards';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { audioManager } from '../audio/audioManager';
import { decideEnemyAction } from '../engine/enemyAI';
import { buildValidTestDeck } from '../test/deckFixtures';

vi.mock('../audio/audioManager', () => ({
  audioManager: { play: vi.fn(), setMuted: vi.fn() },
}));

vi.mock('../engine/enemyAI', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../engine/enemyAI')>();
  return { ...actual, decideEnemyAction: vi.fn(actual.decideEnemyAction) };
});

const AI_DELAY_MS = 700;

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
    const { squad, deck } = buildValidTestDeck();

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

  it('lets the enemy play more than one card in a single turn before passing back', () => {
    const { result } = renderHook(() => useGameEngine());
    const { squad, deck } = buildValidTestDeck();
    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));
    expect(result.current.state.phase).toBe('ROUND_PLAYER_TURN');

    act(() => result.current.dispatch({ type: 'PASS', side: 'player' }));
    expect(result.current.state.phase).toBe('ROUND_ENEMY_TURN');

    const enemyCatCards = result.current.state.enemyHand.filter((c) => 'row' in c);
    vi.mocked(decideEnemyAction)
      .mockReturnValueOnce({ action: 'play', card: enemyCatCards[0] })
      .mockReturnValueOnce({ action: 'play', card: enemyCatCards[1] })
      .mockReturnValueOnce({ action: 'pass' });

    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    let count =
      result.current.state.enemyBoard.indoor.length +
      result.current.state.enemyBoard.outdoor.length;
    expect(count).toBe(1);
    expect(result.current.state.phase).toBe('ROUND_ENEMY_TURN');

    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    count =
      result.current.state.enemyBoard.indoor.length +
      result.current.state.enemyBoard.outdoor.length;
    expect(count).toBe(2);
    expect(result.current.state.phase).toBe('ROUND_ENEMY_TURN');

    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    expect(result.current.state.phase).toBe('ROUND_PLAYER_TURN');
  });

  it('auto-passes for the player on later turns after they forfeit the round', () => {
    const { result } = renderHook(() => useGameEngine());
    const { squad, deck } = buildValidTestDeck();
    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));
    expect(result.current.state.phase).toBe('ROUND_PLAYER_TURN');

    act(() => result.current.dispatch({ type: 'PASS', side: 'player', forfeitRound: true }));
    expect(result.current.state.phase).toBe('ROUND_ENEMY_TURN');
    expect(result.current.state.playerForfeitedRound).toBe(true);

    const enemyCatCard = result.current.state.enemyHand.find((c) => 'row' in c)!;
    vi.mocked(decideEnemyAction)
      .mockReturnValueOnce({ action: 'play', card: enemyCatCard })
      .mockReturnValueOnce({ action: 'pass' });

    // Enemy plays one card, then passes control back to the player.
    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    expect(result.current.state.phase).toBe('ROUND_PLAYER_TURN');
    expect(result.current.state.playerForfeitedRound).toBe(true);

    // The forfeit-round effect auto-passes for the player without further
    // input, which (with no intervening play) resolves the round.
    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    expect(result.current.state.phase).toBe('ROUND_RESOLUTION');
  });

  it('lets the enemy play unshield with a targetCardId, removing a shield the old routing would have missed', () => {
    const { result } = renderHook(() => useGameEngine());
    // A single squad card with speed >= ~3.17 (stage 1's enemy cat-card
    // average: ragdoll/britishShorthair/scottishFold/persian/siamese/
    // abyssinian at speeds 2/2/3/2/5/5, averaging 19/6) so the player
    // deterministically moves first; a 2-card deck (well under the 8-card
    // hand size) so both land in the opening hand regardless of shuffle
    // order.
    const squad = [MOCK_BREEDS[3]]; // Sphynx, speed 4, indoor
    const defendSpecial = SPECIAL_CARDS.find((c) => c.id === 'special-lari-tidur')!;
    const deck = [squad[0], defendSpecial];

    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));
    expect(result.current.state.phase).toBe('ROUND_PLAYER_TURN');

    const catCard = result.current.state.playerHand.find((c) => 'row' in c)!;
    act(() => result.current.dispatch({ type: 'PLAY_CARD', side: 'player', card: catCard }));
    act(() =>
      result.current.dispatch({
        type: 'PLAY_CARD',
        side: 'player',
        card: defendSpecial,
        targetCardId: catCard.id,
      })
    );
    const row = (catCard as { row: 'indoor' | 'outdoor' }).row;
    expect(
      result.current.state.playerBoard[row].find((p) => p.card.id === catCard.id)?.shielded
    ).toBe(true);

    act(() => result.current.dispatch({ type: 'PASS', side: 'player' }));
    expect(result.current.state.phase).toBe('ROUND_ENEMY_TURN');

    const unshieldCard = {
      id: 'test-enemy-unshield',
      name: 'Test Unshield',
      type: 'unshield' as const,
      value: 0,
      description: '',
    };
    vi.mocked(decideEnemyAction).mockReturnValueOnce({ action: 'play', card: unshieldCard });

    act(() => vi.advanceTimersByTime(AI_DELAY_MS));
    expect(
      result.current.state.playerBoard[row].find((p) => p.card.id === catCard.id)?.shielded
    ).toBe(false);
  });
});

describe('useGameEngine side effects', () => {
  it('plays "meow" when a cat card is played', () => {
    const { result } = renderHook(() => useGameEngine());
    const { squad, deck } = buildValidTestDeck();
    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));

    if (result.current.state.phase === 'ROUND_PLAYER_TURN') {
      const catCard = result.current.state.playerHand.find((c) => 'row' in c)!;
      act(() => result.current.dispatch({ type: 'PLAY_CARD', side: 'player', card: catCard }));
      expect(audioManager.play).toHaveBeenCalledWith('meow');
    }
  });

  it('plays the sfx matching the specific special card id, not just its type', () => {
    const { result } = renderHook(() => useGameEngine());
    const { squad, deck } = buildValidTestDeck();
    act(() => result.current.dispatch({ type: 'CONFIRM_SQUAD', squad, deck }));

    if (result.current.state.phase === 'ROUND_PLAYER_TURN') {
      const healCard = SPECIAL_CARDS.find((c) => c.id === 'special-susu-hangat')!;
      act(() =>
        result.current.dispatch({
          type: 'PLAY_CARD',
          side: 'player',
          card: healCard,
          targetCardId: 'nonexistent',
        })
      );
      expect(audioManager.play).toHaveBeenCalledWith('special-susu-hangat');
    }
  });

  it('triggers shaking when an attack special card is played', () => {
    const { result } = renderHook(() => useGameEngine());
    const { squad, deck } = buildValidTestDeck();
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
