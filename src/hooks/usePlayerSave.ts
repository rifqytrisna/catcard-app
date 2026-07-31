import { useCallback, useState } from 'react';
import { loadSave, persistSave, type PlayerSave } from '../persistence/playerSave';
import { addPulledCard, applyFusion, type PullResult } from '../gacha/deckDuplicates';
import type { CatCard, SpecialCard } from '../types/game';

export function usePlayerSave(starterCards: CatCard[], starterSpecials: SpecialCard[]) {
  const [rawSave, setRawSave] = useState<PlayerSave>(() => loadSave(starterCards, starterSpecials));

  const update = useCallback((updater: (current: PlayerSave) => PlayerSave) => {
    setRawSave((current) => {
      const next = updater(current);
      persistSave(next);
      return next;
    });
  }, []);

  const addCoins = useCallback(
    (amount: number) => update((current) => ({ ...current, coins: current.coins + amount })),
    [update]
  );

  // Reads `rawSave` from the render-time closure (not from inside the `update`
  // functional setState updater below) because the caller needs the `PullResult`
  // back synchronously, and setState updater functions don't run synchronously.
  // This is only safe when calls are one-per-render, which matches all real and
  // planned usage today (one pull per button click). If this is ever called twice
  // before a re-render (e.g. a future bulk "pull x10" feature), the second call's
  // queued updater would compute `ownedCards: result.owned` from the same stale
  // `rawSave` snapshot and fully replace `current.ownedCards` with it, silently
  // discarding the first pull's addition.
  const addPulledCardToOwned = useCallback(
    (card: CatCard): PullResult => {
      const currentFusionLevel = rawSave.fusionLevels[card.breedId] ?? 0;
      const result = addPulledCard(rawSave.ownedCards, card, currentFusionLevel);
      update((current) => ({
        ...current,
        ownedCards: result.owned,
        fusionLevels: result.fused
          ? { ...current.fusionLevels, [card.breedId]: result.fusionLevel }
          : current.fusionLevels,
      }));
      return result;
    },
    [rawSave, update]
  );

  const setSquad = useCallback(
    (ids: string[]) => update((current) => ({ ...current, squad: ids })),
    [update]
  );
  const setDeck = useCallback(
    (ids: string[]) => update((current) => ({ ...current, deckCardIds: ids })),
    [update]
  );

  const save: PlayerSave = {
    ...rawSave,
    ownedCards: applyFusion(rawSave.ownedCards, rawSave.fusionLevels),
  };

  return { save, addCoins, addPulledCardToOwned, setSquad, setDeck };
}
