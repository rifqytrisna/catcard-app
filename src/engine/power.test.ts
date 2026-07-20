import { describe, it, expect } from 'vitest';
import { effectivePower, tightBondCount, totalRowPower, type PlacedCard } from './power';
import { MOCK_BREEDS } from '../data/mockBreeds';

const persian = MOCK_BREEDS.find((c) => c.id === 'cat-persian')!; // basePower 5, indoor
const bengal = MOCK_BREEDS.find((c) => c.id === 'cat-bengal')!; // basePower 8, outdoor

function place(card = persian, row = card.row, overrides: Partial<PlacedCard> = {}): PlacedCard {
  return { card, row, shielded: false, reduction: 0, boost: 0, ...overrides };
}

describe('tightBondCount', () => {
  it('counts copies of the same breed on the board', () => {
    const board = [place(), place(), place(bengal)];
    expect(tightBondCount(persian, board)).toBe(2);
  });

  it('caps at 3 copies', () => {
    const board = [place(), place(), place(), place()];
    expect(tightBondCount(persian, board)).toBe(3);
  });
});

describe('effectivePower', () => {
  it('multiplies base power by Tight Bond copy count', () => {
    const board = [place(), place()];
    expect(effectivePower(board[0], board)).toBe(10);
  });

  it('adds the outdoor bonus for outdoor cards', () => {
    const board = [place(bengal, 'outdoor')];
    expect(effectivePower(board[0], board)).toBe(10);
  });

  it('applies full reduction to non-shielded outdoor cards', () => {
    const board = [place(bengal, 'outdoor', { reduction: 3 })];
    expect(effectivePower(board[0], board)).toBe(7);
  });

  it('applies half reduction to non-shielded indoor cards', () => {
    const board = [place(persian, 'indoor', { reduction: 4 })];
    expect(effectivePower(board[0], board)).toBe(3);
  });

  it('ignores reduction entirely when shielded', () => {
    const board = [place(persian, 'indoor', { reduction: 10, shielded: true })];
    expect(effectivePower(board[0], board)).toBe(5);
  });

  it('never returns negative power', () => {
    const board = [place(persian, 'indoor', { reduction: 100 })];
    expect(effectivePower(board[0], board)).toBe(0);
  });

  it('adds boost on top of base power', () => {
    const board = [place(persian, 'indoor', { boost: 4 })];
    expect(effectivePower(board[0], board)).toBe(9);
  });
});

describe('totalRowPower', () => {
  it('sums effective power across placed cards', () => {
    const board = [place(persian), place(bengal, 'outdoor')];
    expect(totalRowPower(board, board)).toBe(15);
  });
});
