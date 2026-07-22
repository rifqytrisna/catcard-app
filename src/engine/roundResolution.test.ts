import { describe, it, expect } from 'vitest';
import { resolveRound, resolveStage } from './roundResolution';
import type { PlacedCard, SideBoard } from './power';
import { MOCK_BREEDS } from '../data/mockBreeds';

const persian = MOCK_BREEDS.find((c) => c.id === 'cat-persian')!; // basePower 5, indoor
const bengal = MOCK_BREEDS.find((c) => c.id === 'cat-bengal')!; // basePower 8, outdoor

function place(card: typeof persian, row = card.row): PlacedCard {
  return { card, row, shielded: false, reduction: 0, boost: 0 };
}

function board(indoor: PlacedCard[] = [], outdoor: PlacedCard[] = []): SideBoard {
  return { indoor, outdoor };
}

describe('resolveRound', () => {
  it('declares the side with higher total power the winner', () => {
    const playerBoard = board([place(bengal, 'outdoor')]); // 8 + 2 = 10
    const enemyBoard = board([place(persian, 'indoor')]); // 5
    expect(resolveRound(playerBoard, enemyBoard)).toBe('player');
  });

  it('declares a tie when totals are equal', () => {
    const playerBoard = board([place(persian, 'indoor')]); // 5
    const enemyBoard = board([place(persian, 'indoor')]); // 5
    expect(resolveRound(playerBoard, enemyBoard)).toBe('tie');
  });

  it('a positive player modifier can turn a loss into a win', () => {
    const playerBoard = board([place(persian, 'indoor')]); // 5
    const enemyBoard = board([place(bengal, 'outdoor')]); // 8 + 2 = 10
    expect(resolveRound(playerBoard, enemyBoard)).toBe('enemy');
    expect(resolveRound(playerBoard, enemyBoard, 6, 0)).toBe('player');
  });

  it('a negative enemy modifier can turn a loss into a win', () => {
    const playerBoard = board([place(persian, 'indoor')]); // 5
    const enemyBoard = board([place(bengal, 'outdoor')]); // 8 + 2 = 10
    expect(resolveRound(playerBoard, enemyBoard, 0, -6)).toBe('player');
  });
});

describe('resolveStage', () => {
  it('declares the player winner at 2 round wins', () => {
    expect(resolveStage(2, 0, 2)).toBe('player');
  });

  it('declares the enemy winner at 2 round wins', () => {
    expect(resolveStage(1, 2, 3)).toBe('enemy');
  });

  it('is ongoing before either side reaches 2 wins and rounds remain', () => {
    expect(resolveStage(1, 1, 2)).toBe('ongoing');
  });

  it('falls back to whoever has more wins after 3 rounds played', () => {
    expect(resolveStage(1, 0, 3)).toBe('player');
  });

  it('favors the player on an exact tie after 3 rounds', () => {
    expect(resolveStage(1, 1, 3)).toBe('player');
  });
});
