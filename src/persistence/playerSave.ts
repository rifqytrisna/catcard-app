import type { CatCard, SpecialCard } from '../types/game';

export interface PlayerSave {
  coins: number;
  ownedCards: CatCard[];
  ownedSpecialCards: SpecialCard[];
  squad: string[];
  deckCardIds: string[];
  fusionLevels: Record<string, number>;
}

const STORAGE_KEY = 'catcard-save-v1';

export function createFreshSave(
  starterCards: CatCard[],
  starterSpecials: SpecialCard[]
): PlayerSave {
  return {
    coins: 0,
    ownedCards: starterCards,
    ownedSpecialCards: starterSpecials,
    squad: [],
    deckCardIds: [],
    fusionLevels: {},
  };
}

function isPlayerSaveShape(
  value: unknown
): value is Omit<PlayerSave, 'fusionLevels'> & { fusionLevels?: unknown } {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.coins === 'number' &&
    Array.isArray(candidate.ownedCards) &&
    Array.isArray(candidate.ownedSpecialCards) &&
    Array.isArray(candidate.squad) &&
    Array.isArray(candidate.deckCardIds)
  );
}

function normalizeFusionLevels(value: unknown): Record<string, number> {
  return typeof value === 'object' && value !== null ? (value as Record<string, number>) : {};
}

export function loadSave(starterCards: CatCard[], starterSpecials: SpecialCard[]): PlayerSave {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return createFreshSave(starterCards, starterSpecials);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlayerSaveShape(parsed)) {
      throw new Error('Malformed save shape');
    }
    return { ...parsed, fusionLevels: normalizeFusionLevels(parsed.fusionLevels) };
  } catch {
    return createFreshSave(starterCards, starterSpecials);
  }
}

export function persistSave(save: PlayerSave): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
}
