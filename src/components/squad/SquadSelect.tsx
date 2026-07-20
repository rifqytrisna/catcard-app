import { useState } from 'react';
import type { CatCard, DeckCard } from '../../types/game';
import { MOCK_BREEDS } from '../../data/mockBreeds';
import { SPECIAL_CARDS } from '../../data/specialCards';
import { buildDeck, buildStarterSpecialCards } from '../../engine/deck';
import { CardView } from '../battle/CardView';

const SQUAD_SIZE = 3;

interface SquadSelectProps {
  onConfirm: (squad: CatCard[], deck: DeckCard[]) => void;
}

export function SquadSelect({ onConfirm }: SquadSelectProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  function toggle(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((existing) => existing !== id);
      if (prev.length >= SQUAD_SIZE) return prev;
      return [...prev, id];
    });
  }

  function confirm() {
    const squad = MOCK_BREEDS.filter((card) => selectedIds.includes(card.id));
    const deck = buildDeck(squad, buildStarterSpecialCards(SPECIAL_CARDS));
    onConfirm(squad, deck);
  }

  return (
    <div className="p-4 text-white">
      <h1 className="mb-4 text-xl font-bold">
        Choose your squad ({selectedIds.length}/{SQUAD_SIZE})
      </h1>
      <div className="mb-4 flex flex-wrap gap-2">
        {MOCK_BREEDS.map((card) => (
          <CardView key={card.id} card={card} onClick={() => toggle(card.id)} />
        ))}
      </div>
      <button
        type="button"
        onClick={confirm}
        disabled={selectedIds.length !== SQUAD_SIZE}
        className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Confirm Squad
      </button>
    </div>
  );
}
