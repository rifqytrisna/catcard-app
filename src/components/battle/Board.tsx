import type { SideBoard } from '../../engine/power';
import { totalRowPower } from '../../engine/power';
import { CardView } from './CardView';

interface BoardProps {
  board: SideBoard;
  label: string;
}

export function Board({ board, label }: BoardProps) {
  const allCards = [...board.indoor, ...board.outdoor];
  const total = totalRowPower(allCards, allCards);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
      <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
        <span>{label}</span>
        <span>Total: {total}</span>
      </div>
      <div className="mb-2">
        <p className="mb-1 text-xs uppercase text-slate-400">Outdoor</p>
        <div className="flex gap-2">
          {board.outdoor.map((placed) => (
            <CardView
              key={placed.card.id}
              card={placed.card}
              powerOverride={totalRowPower([placed], allCards)}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1 text-xs uppercase text-slate-400">Indoor</p>
        <div className="flex gap-2">
          {board.indoor.map((placed) => (
            <CardView
              key={placed.card.id}
              card={placed.card}
              powerOverride={totalRowPower([placed], allCards)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
