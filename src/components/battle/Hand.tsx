import type { DeckCard } from '../../types/game';
import { CardView } from './CardView';

interface HandProps {
  cards: DeckCard[];
  onPlayCard: (card: DeckCard) => void;
  onPass: () => void;
  disabled: boolean;
}

export function Hand({ cards, onPlayCard, onPass, disabled }: HandProps) {
  return (
    <div className="flex items-center gap-3 overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/80 p-3">
      <div className="flex gap-2">
        {cards.map((card) => (
          <CardView
            key={card.id}
            card={card}
            onClick={() => onPlayCard(card)}
            disabled={disabled}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onPass}
        disabled={disabled}
        className="ml-auto rounded-lg border border-slate-600 bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Pass
      </button>
    </div>
  );
}
