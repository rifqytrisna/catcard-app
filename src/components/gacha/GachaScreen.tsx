import { useState } from 'react';
import type { CatCard } from '../../types/game';
import { pullRandomCard } from '../../gacha/pull';
import type { PullResult } from '../../gacha/deckDuplicates';
import { MAX_TIGHT_BOND_COPIES, MAX_FUSION_LEVEL } from '../../engine/constants';

interface GachaScreenProps {
  pool: CatCard[];
  coins: number;
  cost: number;
  onPulled: (card: CatCard) => PullResult;
  onSpendCoins: (amount: number) => void;
}

function describeOutcome(card: CatCard, result: PullResult): string {
  if (result.capped) {
    return `${card.name} is fully invested — try another pull`;
  }
  if (result.fused) {
    return `Fusion! ${card.name}'s power +1 (total +${result.fusionLevel}/${MAX_FUSION_LEVEL})`;
  }
  if (result.wasDuplicate) {
    return `Duplicate! (${result.copiesOwned}/${MAX_TIGHT_BOND_COPIES} for Tight Bond)`;
  }
  return 'First copy!';
}

export function GachaScreen({ pool, coins, cost, onPulled, onSpendCoins }: GachaScreenProps) {
  const [lastPulled, setLastPulled] = useState<CatCard | null>(null);
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const canAfford = coins >= cost;

  function openPack() {
    if (!canAfford) return;
    onSpendCoins(cost);
    const card = pullRandomCard(pool);
    const result = onPulled(card);
    setLastPulled(card);
    setLastMessage(describeOutcome(card, result));
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 text-white">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold">Booster Pack</h1>
        <button
          type="button"
          onClick={() => setInfoOpen((open) => !open)}
          aria-label="What is a Booster Pack?"
          className="flex h-5 w-5 items-center justify-center rounded-full border border-white/40 text-xs text-slate-300"
        >
          ⓘ
        </button>
      </div>
      {infoOpen && (
        <p className="max-w-xs rounded-lg border border-slate-700 bg-slate-800 p-3 text-center text-xs text-slate-300">
          Pulls are always breeds you already own — there&apos;s no undiscovered content to find.
          Landing 2-3 copies of the same breed on the battlefield triggers Tight Bond, multiplying
          that breed&apos;s power. Once a breed hits 3 copies, further pulls of it fuse into
          permanent bonus power instead (+1 each, up to +5).
        </p>
      )}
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
          {lastMessage && <p className="mt-1 text-xs text-slate-300">{lastMessage}</p>}
        </div>
      )}
    </div>
  );
}
