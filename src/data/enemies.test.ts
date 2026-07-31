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

  it('gives stage 2 and 3 access to Wabah Penyakit, and stage 3 also to Semangat Tim', () => {
    const stage1Ids = ENEMY_STAGES[0].deck.map((c) => c.id);
    const stage2Ids = ENEMY_STAGES[1].deck.map((c) => c.id);
    const stage3Ids = ENEMY_STAGES[2].deck.map((c) => c.id);
    expect(stage2Ids).toContain('special-wabah-penyakit');
    expect(stage3Ids).toContain('special-wabah-penyakit');
    expect(stage3Ids).toContain('special-semangat-tim');
    expect(stage1Ids).not.toContain('special-wabah-penyakit');
    expect(stage1Ids).not.toContain('special-semangat-tim');
  });

  it('gives each stage the correct initial hand size and total deck size', () => {
    expect(ENEMY_STAGES[0].initialHandSize).toBe(8);
    expect(ENEMY_STAGES[0].deck).toHaveLength(22);
    expect(ENEMY_STAGES[1].initialHandSize).toBe(10);
    expect(ENEMY_STAGES[1].deck).toHaveLength(26);
    expect(ENEMY_STAGES[2].initialHandSize).toBe(12);
    expect(ENEMY_STAGES[2].deck).toHaveLength(30);
  });
});
