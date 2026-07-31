import { describe, it, expect } from 'vitest';
import { gameReducer, initialGameState, type GameState } from './gameReducer';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';
import { buildValidTestDeck, buildStarterSpecialCards } from '../test/deckFixtures';
import { INITIAL_HAND_SIZE } from './constants';

const squad = MOCK_BREEDS.slice(0, 3);
const deck = buildValidTestDeck().deck;

function confirmedState(): GameState {
  return gameReducer(initialGameState, { type: 'CONFIRM_SQUAD', squad, deck });
}

// Now that SPECIAL_CARDS has 19 members, `squad (3) + 1 copy of each special
// (19) = 22` cards exceeds INITIAL_HAND_SIZE (10), so CONFIRM_SQUAD's random
// shuffle-then-draw can no longer be relied on to land every squad cat card
// in playerHand. Build the hand/deck split deterministically instead of
// depending on the shuffle outcome, keeping the same hand/deck sizes (10/12)
// so downstream deck-size assertions (e.g. the `draw` mechanic test) still
// hold.
function smallHandState(): GameState {
  const specialsForHand = buildStarterSpecialCards(SPECIAL_CARDS, 1);
  const smallDeck = [...squad, ...specialsForHand];
  const state = gameReducer(initialGameState, {
    type: 'CONFIRM_SQUAD',
    squad,
    deck: smallDeck,
  });
  const specialsInHand = specialsForHand.slice(0, INITIAL_HAND_SIZE - squad.length);
  const specialsInDeck = specialsForHand.slice(INITIAL_HAND_SIZE - squad.length);
  return {
    ...state,
    playerHand: [...squad, ...specialsInHand],
    deck: specialsInDeck,
    phase: 'ROUND_PLAYER_TURN',
    activeSide: 'player',
  };
}

const stunCard = {
  id: 'test-stun',
  name: 'Test Stun',
  type: 'stun' as const,
  value: 0,
  description: '',
};
const drawCard = {
  id: 'test-draw',
  name: 'Test Draw',
  type: 'draw' as const,
  value: 2,
  description: '',
};
const discardCard = {
  id: 'test-discard',
  name: 'Test Discard',
  type: 'discard' as const,
  value: 1,
  description: '',
};
const unshieldCard = {
  id: 'test-unshield',
  name: 'Test Unshield',
  type: 'unshield' as const,
  value: 0,
  description: '',
};
const rallyCard = {
  id: 'test-rally',
  name: 'Test Rally',
  type: 'rally' as const,
  value: 4,
  description: '',
};
const curseCard = {
  id: 'test-curse',
  name: 'Test Curse',
  type: 'curse' as const,
  value: 4,
  description: '',
};
const cleanseCard = {
  id: 'test-cleanse',
  name: 'Test Cleanse',
  type: 'cleanse' as const,
  value: 0,
  description: '',
};
const purgeCard = {
  id: 'test-purge',
  name: 'Test Purge',
  type: 'purge' as const,
  value: 0,
  description: '',
};
const cakarMautFixture = {
  id: 'test-cakar-maut',
  name: 'Test Cakar Maut',
  type: 'attack' as const,
  value: 3,
  description: '',
};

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

  it('stores the full built deck in fullDeck', () => {
    const state = confirmedState();
    expect(state.fullDeck).toEqual(deck);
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

  it('an active rally modifier can turn a round loss into a win', () => {
    let state = smallHandState();
    state = {
      ...state,
      playerBoard: {
        indoor: [],
        outdoor: [
          // siamese: basePower 4, outdoor -> effective 6
          { card: MOCK_BREEDS[1], row: 'outdoor', shielded: false, reduction: 0, boost: 0 },
        ],
      },
      enemyBoard: {
        indoor: [],
        outdoor: [
          // bengal: basePower 8, outdoor -> effective 10
          { card: MOCK_BREEDS[4], row: 'outdoor', shielded: false, reduction: 0, boost: 0 },
        ],
      },
      playerPowerModifier: { amount: 5, roundsRemaining: 2 },
    };
    state = gameReducer(state, { type: 'PASS', side: 'player' });
    state = gameReducer(state, { type: 'PASS', side: 'enemy' });
    expect(state.phase).toBe('ROUND_RESOLUTION');
    expect(state.roundsWonPlayer).toBe(1);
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

describe('stun', () => {
  it('sets enemySkipNextTurn when played', () => {
    const setup = smallHandState();
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: stunCard });
    expect(next.enemySkipNextTurn).toBe(true);
  });

  it('a plain pass while stunned consumes the flag without incrementing consecutivePasses or flipping the turn', () => {
    const setup = smallHandState();
    const stunned = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: stunCard });
    const next = gameReducer(stunned, { type: 'PASS', side: 'player' });
    expect(next.enemySkipNextTurn).toBe(false);
    expect(next.consecutivePasses).toBe(stunned.consecutivePasses);
    expect(next.activeSide).toBe('player');
    expect(next.phase).toBe('ROUND_PLAYER_TURN');
  });

  it('a forfeit pass while stunned leaves the flag untouched', () => {
    const setup = smallHandState();
    const stunned = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: stunCard });
    const next = gameReducer(stunned, { type: 'PASS', side: 'player', forfeitRound: true });
    expect(next.enemySkipNextTurn).toBe(true);
    expect(next.playerForfeitedRound).toBe(true);
    expect(next.activeSide).toBe('enemy');
  });
});

describe('draw', () => {
  it('moves the requested number of cards from deck to hand', () => {
    const setup = smallHandState();
    const handSizeBefore = setup.playerHand.length;
    const deckSizeBefore = setup.deck.length;
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: drawCard });
    // drawCard is a synthetic fixture never present in setup.playerHand (like
    // the other mechanic-test fixtures), so playing it does not remove
    // anything from the hand via the id filter -- only the drawn cards are
    // added.
    expect(next.playerHand.length).toBe(handSizeBefore + drawCard.value);
    expect(next.deck.length).toBe(deckSizeBefore - drawCard.value);
  });
});

describe('discard', () => {
  it("removes exactly one card from the opponent's hand", () => {
    const setup = smallHandState();
    const enemyHandSizeBefore = setup.enemyHand.length;
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: discardCard });
    expect(next.enemyHand.length).toBe(enemyHandSizeBefore - 1);
    expect(next.playerHand.some((c) => c.id === discardCard.id)).toBe(false);
  });

  it('is a no-op on the opponent hand when it is empty', () => {
    const setup: GameState = { ...smallHandState(), enemyHand: [] };
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: discardCard });
    expect(next.enemyHand).toHaveLength(0);
  });
});

describe('unshield', () => {
  it("clears a target enemy card's shield", () => {
    const setup: GameState = {
      ...smallHandState(),
      enemyBoard: {
        indoor: [],
        outdoor: [{ card: MOCK_BREEDS[4], row: 'outdoor', shielded: true, reduction: 0, boost: 0 }],
      },
    };
    const next = gameReducer(setup, {
      type: 'PLAY_CARD',
      side: 'player',
      card: unshieldCard,
      targetCardId: MOCK_BREEDS[4].id,
    });
    expect(next.enemyBoard.outdoor[0].shielded).toBe(false);
  });
});

describe('rally and curse', () => {
  it('rally sets a 2-round power bonus on the acting side', () => {
    const setup = smallHandState();
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: rallyCard });
    expect(next.playerPowerModifier).toEqual({ amount: rallyCard.value, roundsRemaining: 2 });
    expect(next.enemyPowerModifier).toBeNull();
  });

  it('curse sets a 2-round power penalty on the opponent', () => {
    const setup = smallHandState();
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: curseCard });
    expect(next.enemyPowerModifier).toEqual({ amount: -curseCard.value, roundsRemaining: 2 });
    expect(next.playerPowerModifier).toBeNull();
  });

  it('a new rally overwrites an existing one on the same side (no stacking)', () => {
    const setup = smallHandState();
    const first = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: rallyCard });
    const second = gameReducer(first, { type: 'PLAY_CARD', side: 'player', card: rallyCard });
    expect(second.playerPowerModifier).toEqual({ amount: rallyCard.value, roundsRemaining: 2 });
  });
});

describe('cleanse and purge', () => {
  it("cleanse clears the acting side's own power modifier", () => {
    const setup: GameState = {
      ...smallHandState(),
      playerPowerModifier: { amount: -3, roundsRemaining: 1 },
    };
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: cleanseCard });
    expect(next.playerPowerModifier).toBeNull();
  });

  it("purge clears the opponent's power modifier", () => {
    const setup: GameState = {
      ...smallHandState(),
      enemyPowerModifier: { amount: 5, roundsRemaining: 1 },
    };
    const next = gameReducer(setup, { type: 'PLAY_CARD', side: 'player', card: purgeCard });
    expect(next.enemyPowerModifier).toBeNull();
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

  it('resets consecutivePasses/playerForfeitedRound/enemySkipNextTurn and decays power modifiers for the next round', () => {
    const state: GameState = {
      ...confirmedState(),
      consecutivePasses: 1,
      playerForfeitedRound: true,
      enemySkipNextTurn: true,
      playerPowerModifier: { amount: 4, roundsRemaining: 2 },
      enemyPowerModifier: { amount: -4, roundsRemaining: 1 },
      lastRoundOutcome: 'tie',
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_ROUND' });
    expect(next.consecutivePasses).toBe(0);
    expect(next.playerForfeitedRound).toBe(false);
    expect(next.enemySkipNextTurn).toBe(false);
    expect(next.playerPowerModifier).toEqual({ amount: 4, roundsRemaining: 1 });
    expect(next.enemyPowerModifier).toBeNull();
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

  it('resets consecutivePasses, playerForfeitedRound, enemySkipNextTurn, and power modifiers for the next stage', () => {
    const state: GameState = {
      ...confirmedState(),
      currentStageIndex: 0,
      consecutivePasses: 1,
      playerForfeitedRound: true,
      enemySkipNextTurn: true,
      playerPowerModifier: { amount: 4, roundsRemaining: 2 },
      enemyPowerModifier: { amount: -4, roundsRemaining: 2 },
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_STAGE' });
    expect(next.consecutivePasses).toBe(0);
    expect(next.playerForfeitedRound).toBe(false);
    expect(next.enemySkipNextTurn).toBe(false);
    expect(next.playerPowerModifier).toBeNull();
    expect(next.enemyPowerModifier).toBeNull();
  });

  it('resets playerHand and deck to a fresh draw from fullDeck, even if the previous stage emptied them', () => {
    const state: GameState = {
      ...confirmedState(),
      currentStageIndex: 0,
      deck: [],
      playerHand: [],
    };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_STAGE' });
    expect(next.playerHand).toHaveLength(INITIAL_HAND_SIZE);
    expect(next.deck).toHaveLength(next.fullDeck.length - INITIAL_HAND_SIZE);
  });
});

describe('enemy deck reserve and replenishment', () => {
  it("draws stage 1's initial hand size into enemyHand and keeps the rest as enemyDeck", () => {
    const state = confirmedState();
    expect(state.enemyHand).toHaveLength(8);
    expect(state.enemyDeck).toHaveLength(14);
  });

  it('grows enemyHand by ENEMY_ROUND_REPLENISH_SIZE from enemyDeck on ACKNOWLEDGE_ROUND', () => {
    const state: GameState = { ...confirmedState(), lastRoundOutcome: 'tie' };
    const enemyHandSizeBefore = state.enemyHand.length;
    const enemyDeckSizeBefore = state.enemyDeck.length;
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_ROUND' });
    expect(next.enemyHand.length).toBe(enemyHandSizeBefore + 2);
    expect(next.enemyDeck.length).toBe(enemyDeckSizeBefore - 2);
  });

  it('does not overdraw when enemyDeck has fewer cards than the replenish size', () => {
    const state: GameState = {
      ...confirmedState(),
      lastRoundOutcome: 'tie',
      enemyDeck: [cakarMautFixture],
    };
    const enemyHandSizeBefore = state.enemyHand.length;
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_ROUND' });
    expect(next.enemyDeck).toHaveLength(0);
    expect(next.enemyHand.length).toBe(enemyHandSizeBefore + 1);
  });

  it("resets enemyHand/enemyDeck to the next stage's sizes on ACKNOWLEDGE_STAGE", () => {
    const state: GameState = { ...confirmedState(), currentStageIndex: 0 };
    const next = gameReducer(state, { type: 'ACKNOWLEDGE_STAGE' });
    expect(next.enemyHand).toHaveLength(10);
    expect(next.enemyDeck).toHaveLength(16);
  });
});
