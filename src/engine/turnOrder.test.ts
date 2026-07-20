import { describe, it, expect } from 'vitest';
import { determineFirstRoundOrder, determineNextRoundOrder } from './turnOrder';

describe('determineFirstRoundOrder', () => {
  it('gives the turn to the higher average speed side', () => {
    expect(determineFirstRoundOrder(5, 3)).toBe('player');
    expect(determineFirstRoundOrder(2, 4)).toBe('enemy');
  });

  it('favors the player on a speed tie', () => {
    expect(determineFirstRoundOrder(3, 3)).toBe('player');
  });
});

describe('determineNextRoundOrder', () => {
  it('gives the next turn to the loser of the previous round', () => {
    expect(determineNextRoundOrder('player', 'player')).toBe('enemy');
    expect(determineNextRoundOrder('enemy', 'enemy')).toBe('player');
  });

  it('keeps the same starter on a tie', () => {
    expect(determineNextRoundOrder('tie', 'enemy')).toBe('enemy');
  });
});
