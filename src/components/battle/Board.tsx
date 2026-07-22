import type { Row } from '../../types/game';
import type { SideBoard, PlacedCard } from '../../engine/power';
import { totalRowPower } from '../../engine/power';
import { CardView } from './CardView';

interface BoardProps {
  board: SideBoard;
  label: string;
  targetCards?: boolean;
  targetRows?: boolean;
  onTargetCard?: (cardId: string) => void;
  onTargetRow?: (row: Row) => void;
  powerModifierAmount?: number;
}

export function Board({
  board,
  label,
  targetCards = false,
  targetRows = false,
  onTargetCard,
  onTargetRow,
  powerModifierAmount = 0,
}: BoardProps) {
  const allCards = [...board.indoor, ...board.outdoor];
  const total = totalRowPower(allCards, allCards) + powerModifierAmount;

  function renderCards(placedList: PlacedCard[]) {
    return placedList.map((placed) => (
      <CardView
        key={placed.card.id}
        card={placed.card}
        powerOverride={totalRowPower([placed], allCards)}
        highlighted={targetCards}
        onClick={targetCards ? () => onTargetCard?.(placed.card.id) : undefined}
        tabIndex={targetRows && !targetCards ? -1 : undefined}
      />
    ));
  }

  function renderRow(row: Row, placedList: PlacedCard[]) {
    const rowLabel = row === 'indoor' ? 'Indoor' : 'Outdoor';
    const cards = <div className="flex gap-2">{renderCards(placedList)}</div>;
    if (!targetRows) {
      return (
        <div>
          <p className="mb-1 text-xs uppercase text-slate-400">{rowLabel}</p>
          {cards}
        </div>
      );
    }
    return (
      <div
        role="button"
        tabIndex={0}
        aria-label={`Target ${rowLabel} row`}
        onClick={() => onTargetRow?.(row)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTargetRow?.(row);
          }
        }}
        className="w-full rounded-lg border border-amber-400 p-1 text-left ring-1 ring-amber-400"
      >
        <p className="mb-1 text-xs uppercase text-slate-400">{rowLabel}</p>
        {cards}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
      <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
        <span>{label}</span>
        <span>Total: {total}</span>
      </div>
      <div className="mb-2">{renderRow('outdoor', board.outdoor)}</div>
      <div>{renderRow('indoor', board.indoor)}</div>
    </div>
  );
}
