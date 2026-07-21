import type { DeckCard } from '../../types/game';
import { isCatCard } from '../../types/game';

interface CardViewProps {
  card: DeckCard;
  onClick?: () => void;
  disabled?: boolean;
  powerOverride?: number;
  highlighted?: boolean;
  ariaPressed?: boolean;
  tabIndex?: number;
}

export function CardView({
  card,
  onClick,
  disabled = false,
  powerOverride,
  highlighted = false,
  ariaPressed,
  tabIndex,
}: CardViewProps) {
  const power = isCatCard(card) ? (powerOverride ?? card.basePower) : card.value;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={ariaPressed}
      tabIndex={tabIndex}
      className={`flex w-24 flex-col items-center rounded-lg border ${
        highlighted ? 'border-amber-400 ring-2 ring-amber-400' : 'border-slate-600'
      } bg-slate-800 p-2 text-center transition hover:-translate-y-1 hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0`}
    >
      <span className="text-sm font-semibold text-white">{card.name}</span>
      {isCatCard(card) && <span className="text-xs text-amber-300">{card.rarity}</span>}
      <span className="mt-1 text-lg font-bold text-emerald-300">{power}</span>
    </button>
  );
}
