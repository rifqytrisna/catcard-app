import { describe, it, expect } from 'vitest';
import { gameReducer, initialGameState, type GameState } from './gameReducer';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { buildStarterSpecialCards } from './deck';
import { SPECIAL_CARDS } from '../data/specialCards';
import { buildValidTestDeck } from '../test/deckFixtures';

const squad = MOCK_BREEDS.slice(0, 3);
const deck = buildValidTestDeck().deck;

function confirmedState(): GameState {
  return gameReducer(initialGameState, { type: 'CONFIRM_SQUAD', squad, deck });
}

describe('CONFIRM_SQUAD', () => {
  it('draws an initial hand and moves out of SQUAD_SELECT', () => {
    const state = confirmedState();
    expect(state.phase === 'ROUND_PLAYER_TURN' || state.phase === 'ROUND_ENEMY_TURN').toBe(true);
    expect(state.playerHand).toHaveLength(10);
    expect(state.enemyHand.length).toBeGreaterThan(0);
  });

  it('seeds coins from startingCoins when provided', () => {
    const state = gameReducer(initialGameState, {
      type: 'CONFIRM_SQUAD',
      squad,
      deck,
      startingCoins: 340,
    });
    expect(state.coins).toBe(340);
  });

  it('defaults coins to 0 when startingCoins is omitted', () => {
    const state = confirmedState();
    expect(state.coins).toBe(0);
  });
});

describe('PLAY_CARD with a cat card', () => {
  it('places the card into its fixed row and removes it from hand', () => {
    // Use a deck sized at or below the hand size (squad + 1 copy of each
    // special) so every card is guaranteed to be drawn into the hand
    // regardless of shuffle order, ensuring a squad cat card is always present.
    const smallDeck = [...squad, ...buildStarterSpecialCards(SPECIAL_CARDS, 1)];
    const state = gameReducer(initialGameState, {
      type: 'CONFIRM_SQUAD',
      squad,
      deck: smallDeck,
    });
    const catCard = state.playerHand.find((c) => 'row' in c)!;
    const next = gameReducer(
      { ...state, phase: 'ROUND_PLAYER_TURN', activeSide: 'player' },
      {
        type: 'PLAY_CARD',
        side: 'player',
        card: catCard,
      }
    );
    const row = (catCard as { row: 'indoor' | 'outdoor' }).row;
    expect(next.playerBoard[row].some((p) => p.card.id === catCard.id)).toBe(true);
    expect(next.playerHand.some((c) => c.id === catCard.id)).toBe(false);
  });
});

describe('PLAY_CARD guard against wrong-side actions', () => {
  it('is a no-op when the acting side is not the active side', () => {
    const state = confirmedState();
    const setup: GameState = { ...state, phase: 'ROUND_PLAYER_TURN', activeSide: 'player' };
    const catCard = setup.enemyHand.find((c) => 'row' in c)!;
    const next = gameReducer(setup, {
      type: 'PLAY_CARD',
      side: 'enemy',
      card: catCard,
    });
    expect(next).toEqual(setup);
    const row = (catCard as { row: 'indoor' | 'outdoor' }).row;
    expect(next.enemyBoard[row].some((p) => p.card.id === catCard.id)).toBe(false);
    expect(next.enemyHand.some((c) => c.id === catCard.id)).toBe(true);
  });
});

describe('PASS from both sides', () => {
  it('resolves the round and increments the winner round count', () => {
    let state = confirmedState();
    state = {
      ...state,
      phase: 'ROUND_PLAYER_TURN',
      activeSide: 'player',
      playerBoard: {
        indoor: [],
        outdoor: [
          { card: MOCK_BREEDS[4], row: 'outdoor', shielded: false, reduction: 0, boost: 0 },
        ],
      },
    };
    state = gameReducer(state, { type: 'PASS', side: 'player' });
    expect(state.phase).toBe('ROUND_ENEMY_TURN');
    state = gameReducer(state, { type: 'PASS', side: 'enemy' });
    expect(state.phase).toBe('ROUND_RESOLUTION');
    expect(state.roundsWonPlayer).toBe(1);
  });
});

describe('PASS guard against wrong-phase actions', () => {
  it('is a no-op when the phase is not a turn phase', () => {
    const state: GameState = { ...confirmedState(), phase: 'STAGE_RESULT', activeSide: 'player' };
    const next = gameReducer(state, { type: 'PASS', side: 'player' });
    expect(next).toEqual(state);
    expect(next.phase).toBe('STAGE_RESULT');
    expect(next.playerPassed).toBe(false);
  });
});

describe('ACKNOWLEDGE_ROUND', () => {
  it('moves to GAME_OVER when the enemy reaches 2 round wins', () => {
    const state: GameState = {
      ...confirmedState(),
      roundsWonEnemy: 2,
      roundsWonPlayer: 0,
      roundsPlayed: 2,
      lastRoundOutcome: 'enemy',
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_ROUND' });
    expect(next.phase).toBe('GAME_OVER');
  });

  it('moves to STAGE_RESULT and awards coins when the player reaches 2 round wins', () => {
    const state: GameState = {
      ...confirmedState(),
      roundsWonPlayer: 2,
      roundsWonEnemy: 0,
      roundsPlayed: 2,
      lastRoundOutcome: 'player',
      coins: 0,
      currentStageIndex: 0,
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_ROUND' });
    expect(next.phase).toBe('STAGE_RESULT');
    expect(next.coins).toBe(20);
  });
});

describe('ACKNOWLEDGE_STAGE', () => {
  it('advances to the next stage and resets round counters', () => {
    const state: GameState = {
      ...confirmedState(),
      currentStageIndex: 0,
      roundsWonPlayer: 2,
      roundsWonEnemy: 0,
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_STAGE' });
    expect(next.currentStageIndex).toBe(1);
    expect(next.roundsWonPlayer).toBe(0);
    expect(next.roundsWonEnemy).toBe(0);
  });

  it('moves to RUN_COMPLETE after the last stage', () => {
    const state: GameState = { ...confirmedState(), currentStageIndex: 2 };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_STAGE' });
    expect(next.phase).toBe('RUN_COMPLETE');
  });
});
