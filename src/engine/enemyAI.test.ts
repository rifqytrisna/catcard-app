import { describe, it, expect } from 'vitest';
import { decideEnemyAction } from './enemyAI';
import { MOCK_BREEDS } from '../data/mockBreeds';
import { SPECIAL_CARDS } from '../data/specialCards';

describe('decideEnemyAction', () => {
  it('passes when the hand is empty', () => {
    expect(decideEnemyAction([], 0, 10)).toEqual({ action: 'pass' });
  });

  it('passes when leading by a safe margin', () => {
    const hand = [MOCK_BREEDS[0]];
    expect(decideEnemyAction(hand, 10, 5)).toEqual({ action: 'pass' });
  });

  it('plays its highest-power cat card when behind', () => {
    const weak = MOCK_BREEDS.find((c) => c.id === 'cat-ragdoll')!; // basePower 4
    const strong = MOCK_BREEDS.find((c) => c.id === 'cat-savannah')!; // basePower 9
    const decision = decideEnemyAction([weak, strong], 2, 10);
    expect(decision).toEqual({ action: 'play', card: strong });
  });

  it('plays a special card when no cat cards remain in hand', () => {
    const specialOnly = [SPECIAL_CARDS[0]];
    const decision = decideEnemyAction(specialOnly, 2, 10);
    expect(decision).toEqual({ action: 'play', card: SPECIAL_CARDS[0] });
  });
});
