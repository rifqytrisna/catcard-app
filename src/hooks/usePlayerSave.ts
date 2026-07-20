import { useCallback, useState } from 'react';
import { loadSave, persistSave, type PlayerSave } from '../persistence/playerSave';
import { addPulledCard } from '../gacha/deckDuplicates';
import type { CatCard, SpecialCard } from '../types/game';

export function usePlayerSave(starterCards: CatCard[], starterSpecials: SpecialCard[]) {
  const [save, setSave] = useState<PlayerSave>(() => loadSave(starterCards, starterSpecials));

  const update = useCallback((updater: (current: PlayerSave) => PlayerSave) => {
    setSave((current) => {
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
    (card: CatCard) =>
      update((current) => {
        const { owned } = addPulledCard(current.ownedCards, card);
        return { ...current, ownedCards: owned };
      }),
    [update]
  );

  const setSquad = useCallback(
    (ids: string[]) => update((current) => ({ ...current, squad: ids })),
    [update]
  );
  const setDeck = useCallback(
    (ids: string[]) => update((current) => ({ ...current, deckCardIds: ids })),
    [update]
  );

  return { save, addCoins, addPulledCardToOwned, setSquad, setDeck };
}
