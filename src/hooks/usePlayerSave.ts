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
