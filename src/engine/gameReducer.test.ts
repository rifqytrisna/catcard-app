import { describe, it, expect } from 'vitest';
import { gameReducer, initialGameState, type GameState } from './gameReducer';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';
import { buildValidTestDeck, buildStarterSpecialCards } from '../test/deckFixtures';

const squad = MOCK_BREEDS.slice(0, 3);
const deck = buildValidTestDeck().deck;

function confirmedState(): GameState {
  return gameReducer(initialGameState, { type: 'CONFIRM_SQUAD', squad, deck });
}

// A deck sized at or below the hand size (squad + 1 copy of each special) so
// every card is guaranteed to be drawn into the hand regardless of shuffle
// order, ensuring squad cat cards are always present in playerHand.
function smallHandState(): GameState {
  const smallDeck = [...squad, ...buildStarterSpecialCards(SPECIAL_CARDS, 1)];
  const state = gameReducer(initialGameState, {
    type: 'CONFIRM_SQUAD',
    squad,
    deck: smallDeck,
  });
  return { ...state, phase: 'ROUND_PLAYER_TURN', activeSide: 'player' };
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
    const setup = smallHandState();
    const catCard = setup.playerHand.find((c) => 'row' in c)!;
    const next = gameReducer(setup, {
      type: 'PLAY_CARD',
      side: 'player',
      card: catCard,
    });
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

describe('PLAY_CARD does not flip the turn', () => {
  it('keeps the same side active after a single card play', () => {
    const setup = smallHandState();
    const catCard = setup.playerHand.find((c) => 'row' in c)!;
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: catCard });
    expect(next.activeSide).toBe('player');
    expect(next.phase).toBe('ROUND_PLAYER_TURN');
    expect(next.consecutivePasses).toBe(0);
  });

  it('allows the same side to play a second card in the same turn', () => {
    const setup = smallHandState();
    const catCards = setup.playerHand.filter((c) => 'row' in c);
    const afterFirst = gameReducer(setup, {
      type: 'PLAY_CARD',
      side: 'player',
      card: catCards[0],
    });
    expect(afterFirst.activeSide).toBe('player');
    const afterSecond = gameReducer(afterFirst, {
      type: 'PLAY_CARD',
      side: 'player',
      card: catCards[1],
    });
    expect(afterSecond.activeSide).toBe('player');
    expect(afterSecond.phase).toBe('ROUND_PLAYER_TURN');
    const rowOf = (c: (typeof catCards)[number]) => (c as { row: 'indoor' | 'outdoor' }).row;
    expect(
      afterSecond.playerBoard[rowOf(catCards[0])].some((p) => p.card.id === catCards[0].id)
    ).toBe(true);
    expect(
      afterSecond.playerBoard[rowOf(catCards[1])].some((p) => p.card.id === catCards[1].id)
    ).toBe(true);
  });
});

describe('PASS round-end via consecutivePasses', () => {
  it('resolves the round after two passes in a row and increments the winner round count', () => {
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
    expect(state.consecutivePasses).toBe(1);
    state = gameReducer(state, { type: 'PASS', side: 'enemy' });
    expect(state.phase).toBe('ROUND_RESOLUTION');
    expect(state.roundsWonPlayer).toBe(1);
  });

  it('does not resolve the round when a card is played between two passes', () => {
    const setup = smallHandState();
    let state = gameReducer(setup, { type: 'PASS', side: 'player' });
    expect(state.phase).toBe('ROUND_ENEMY_TURN');
    expect(state.consecutivePasses).toBe(1);

    const enemyCard = state.enemyHand.find((c) => 'row' in c)!;
    state = gameReducer(state, { type: 'PLAY_CARD', side: 'enemy', card: enemyCard });
    expect(state.consecutivePasses).toBe(0);
    expect(state.activeSide).toBe('enemy');

    state = gameReducer(state, { type: 'PASS', side: 'enemy' });
    expect(state.phase).toBe('ROUND_PLAYER_TURN');
    expect(state.consecutivePasses).toBe(1);
  });
});

describe('PASS with forfeitRound', () => {
  it('sets playerForfeitedRound when forfeitRound is true', () => {
    const setup = smallHandState();
    const next = gameReducer(setup, { type: 'PASS', side: 'player', forfeitRound: true });
    expect(next.playerForfeitedRound).toBe(true);
  });

  it('leaves playerForfeitedRound false for a plain pass', () => {
    const setup = smallHandState();
    const next = gameReducer(setup, { type: 'PASS', side: 'player' });
    expect(next.playerForfeitedRound).toBe(false);
  });

  it('persists through an intervening enemy play and pass', () => {
    let state = gameReducer(smallHandState(), {
      type: 'PASS',
      side: 'player',
      forfeitRound: true,
    });
    expect(state.playerForfeitedRound).toBe(true);

    const enemyCard = state.enemyHand.find((c) => 'row' in c)!;
    state = gameReducer(state, { type: 'PLAY_CARD', side: 'enemy', card: enemyCard });
    expect(state.playerForfeitedRound).toBe(true);

    state = gameReducer(state, { type: 'PASS', side: 'enemy' });
    expect(state.playerForfeitedRound).toBe(true);
  });
});

describe('PASS guard against wrong-phase actions', () => {
  it('is a no-op when the phase is not a turn phase', () => {
    const state: GameState = { ...confirmedState(), phase: 'STAGE_RESULT', activeSide: 'player' };
    const next = gameReducer(state, { type: 'PASS', side: 'player' });
    expect(next).toEqual(state);
    expect(next.phase).toBe('STAGE_RESULT');
    expect(next.consecutivePasses).toBe(0);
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

  it('resets consecutivePasses and playerForfeitedRound for the next round', () => {
    const state: GameState = {
      ...confirmedState(),
      consecutivePasses: 1,
      playerForfeitedRound: true,
      lastRoundOutcome: 'tie',
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_ROUND' });
    expect(next.consecutivePasses).toBe(0);
    expect(next.playerForfeitedRound).toBe(false);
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

  it('resets consecutivePasses and playerForfeitedRound for the next stage', () => {
    const state: GameState = {
      ...confirmedState(),
      currentStageIndex: 0,
      consecutivePasses: 1,
      playerForfeitedRound: true,
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_STAGE' });
    expect(next.consecutivePasses).toBe(0);
    expect(next.playerForfeitedRound).toBe(false);
  });
});
