import { useState } from 'react';
import type { CatCard } from '../../types/game';
import { pullRandomCard } from '../../gacha/pull';

interface GachaScreenProps {
  pool: CatCard[];
  coins: number;
  cost: number;
  onPulled: (card: CatCard) => void;
  onSpendCoins: (amount: number) => void;
}

export function GachaScreen({ pool, coins, cost, onPulled, onSpendCoins }: GachaScreenProps) {
  const [lastPulled, setLastPulled] = useState<CatCard | null>(null);
  const canAfford = coins >= cost;

  function openPack() {
    if (!canAfford) return;
    onSpendCoins(cost);
    const card = pullRandomCard(pool);
    setLastPulled(card);
    onPulled(card);
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 text-white">
      <h1 className="text-xl font-bold">Booster Pack</h1>
      <p className="text-amber-300">Cost: {cost} 🏆</p>
      <button
        type="button"
        onClick={openPack}
        disabled={!canAfford}
        className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Open Pack
      </button>
      {lastPulled && (
        <div className="mt-4 rounded-lg border border-amber-400 bg-slate-800 p-4 text-center">
          <p className="text-sm uppercase text-amber-300">{lastPulled.rarity}</p>
          <p className="text-lg font-bold">{lastPulled.name}</p>
        </div>
      )}
    </div>
  );
}
