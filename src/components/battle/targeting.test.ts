import { describe, it, expect } from 'vitest';
import { targetingInstruction } from './targeting';

describe('targetingInstruction', () => {
  it('describes an enemy-card target for attack', () => {
    expect(targetingInstruction('attack')).toMatch(/enemy card/i);
  });
  it('describes a friendly-card target for heal', () => {
    expect(targetingInstruction('heal')).toMatch(/friendly card/i);
  });
  it('describes a friendly-card target for defend', () => {
    expect(targetingInstruction('defend')).toMatch(/friendly card/i);
  });
  it('describes an enemy-row target for debuff', () => {
    expect(targetingInstruction('debuff')).toMatch(/enemy row/i);
  });
  it('describes an enemy-card target for unshield', () => {
    expect(targetingInstruction('unshield')).toMatch(/enemy card/i);
  });

  it.each(['stun', 'draw', 'discard', 'rally', 'curse', 'cleanse', 'purge'] as const)(
    'returns a non-empty defensive string for the self-cast type %s',
    (type) => {
      expect(targetingInstruction(type).length).toBeGreaterThan(0);
    }
  );
});
