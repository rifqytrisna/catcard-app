import { useState } from 'react';
import type { CatCard, DeckCard, SpecialCard } from '../../types/game';
import { buildDeck, validateDeck } from '../../engine/deck';
import { MIN_DECK_SIZE, MAX_DECK_SIZE, MAX_SPECIAL_CARDS } from '../../engine/constants';
import { CardView } from '../battle/CardView';

interface DeckBuilderProps {
  availableCards: CatCard[];
  availableSpecials: SpecialCard[];
  initialSelectedIds?: string[];
  onConfirm: (squad: CatCard[], deck: DeckCard[]) => void;
}

export function DeckBuilder({
  availableCards,
  availableSpecials,
  initialSelectedIds = [],
  onConfirm,
}: DeckBuilderProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => {
    const ownedIds = new Set([...availableCards, ...availableSpecials].map((c) => c.id));
    return new Set(initialSelectedIds.filter((id) => ownedIds.has(id)));
  });

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const selectedUnits = availableCards.filter((c) => selectedIds.has(c.id));
  const selectedSpecials = availableSpecials.filter((c) => selectedIds.has(c.id));
  const total = selectedUnits.length + selectedSpecials.length;
  const validation = validateDeck(selectedUnits, selectedSpecials);

  function confirm() {
    const deck = buildDeck(selectedUnits, selectedSpecials);
    onConfirm(selectedUnits, deck);
  }

  return (
    <div className="p-4 text-white">
      <div className="sticky top-0 z-10 mb-4 flex items-center justify-between gap-3 rounded-lg bg-slate-800 p-3">
        <span className="text-sm">
          Units {selectedUnits.length} · Specials {selectedSpecials.length}/{MAX_SPECIAL_CARDS} ·
          Total {total}/{MIN_DECK_SIZE}–{MAX_DECK_SIZE}
        </span>
        <div className="flex items-center gap-3">
          {!validation.valid && <span className="text-xs text-amber-300">{validation.reason}</span>}
          <button
            type="button"
            onClick={confirm}
            disabled={!validation.valid}
            className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm Deck
          </button>
        </div>
      </div>

      <h2 className="mb-2 text-lg font-bold">Units</h2>
      <div className="mb-6 flex flex-wrap gap-2">
        {availableCards.map((card) => (
          <CardView
            key={card.id}
            card={card}
            onClick={() => toggle(card.id)}
            highlighted={selectedIds.has(card.id)}
            ariaPressed={selectedIds.has(card.id)}
            variant="full"
          />
        ))}
      </div>

      <h2 className="mb-2 text-lg font-bold">Special Cards</h2>
      <div className="flex flex-wrap gap-2">
        {availableSpecials.map((card) => (
          <CardView
            key={card.id}
            card={card}
            onClick={() => toggle(card.id)}
            highlighted={selectedIds.has(card.id)}
            ariaPressed={selectedIds.has(card.id)}
            variant="full"
          />
        ))}
      </div>
    </div>
  );
}
