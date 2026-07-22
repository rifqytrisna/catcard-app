import type { DeckCard } from '../../types/game';
import { isCatCard } from '../../types/game';
import { CatCardFace } from './CatCardFace';
import { SpecialCardFace } from './SpecialCardFace';

interface CardViewProps {
  card: DeckCard;
  onClick?: () => void;
  disabled?: boolean;
  powerOverride?: number;
  highlighted?: boolean;
  ariaPressed?: boolean;
  tabIndex?: number;
  variant?: 'full' | 'compact';
}

export function CardView({
  card,
  onClick,
  disabled = false,
  powerOverride,
  highlighted = false,
  ariaPressed,
  tabIndex,
  variant = 'compact',
}: CardViewProps) {
  const power = isCatCard(card) ? (powerOverride ?? card.basePower) : card.value;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={ariaPressed}
      tabIndex={tabIndex}
      className={`rounded-lg bg-transparent p-0 text-left transition hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${
        highlighted ? 'ring-2 ring-emerald-400' : ''
      }`}
    >
      {isCatCard(card) ? (
        <CatCardFace card={card} power={power} variant={variant} />
      ) : (
        <SpecialCardFace card={card} variant={variant} />
      )}
    </button>
  );
}
