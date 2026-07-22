import { describe, it, expect } from 'vitest';
import { LOCAL_BREED_FIXTURE } from './localBreedFixture';

describe('LOCAL_BREED_FIXTURE', () => {
  it('has exactly 10 breeds', () => {
    expect(LOCAL_BREED_FIXTURE).toHaveLength(10);
  });

  it('gives every breed valid 1-5 stat fields and a 0/1 indoor flag', () => {
    for (const breed of LOCAL_BREED_FIXTURE) {
      expect(breed.energy_level).toBeGreaterThanOrEqual(1);
      expect(breed.energy_level).toBeLessThanOrEqual(5);
      expect(breed.intelligence).toBeGreaterThanOrEqual(1);
      expect(breed.intelligence).toBeLessThanOrEqual(5);
      expect(breed.grooming).toBeGreaterThanOrEqual(1);
      expect(breed.grooming).toBeLessThanOrEqual(5);
      expect([0, 1]).toContain(breed.indoor);
    }
  });

  it('has unique breed ids', () => {
    const ids = new Set(LOCAL_BREED_FIXTURE.map((b) => b.id));
    expect(ids.size).toBe(10);
  });

  it('gives every breed a non-empty description', () => {
    for (const breed of LOCAL_BREED_FIXTURE) {
      expect(breed.description).toBeTruthy();
    }
  });
});
