import { describe, it, expect } from 'vitest';
import { ENEMY_STAGES } from './enemies';

describe('ENEMY_STAGES', () => {
  it('has exactly 3 stages in order', () => {
    expect(ENEMY_STAGES).toHaveLength(3);
    expect(ENEMY_STAGES.map((s) => s.id)).toEqual([
      'stage-1-kutu-nakal',
      'stage-2-kuman-jahat',
      'stage-3-jadwal-mandi',
    ]);
  });

  it('gives each stage a non-empty deck', () => {
    for (const stage of ENEMY_STAGES) {
      expect(stage.deck.length).toBeGreaterThan(0);
    }
  });

  it('assigns the correct mechanic to each stage', () => {
    expect(ENEMY_STAGES[0].mechanic.id).toBe('lowest-power-drain');
    expect(ENEMY_STAGES[1].mechanic.id).toBe('stacking-drain');
    expect(ENEMY_STAGES[2].mechanic.id).toBe('row-wipe-ultimate');
  });
});
