interface EnemyHandProps {
  count: number;
}

// Only ever receives a card count, never the enemy's actual DeckCard data —
// so it structurally cannot leak what the enemy is holding.
export function EnemyHand({ count }: EnemyHandProps) {
  if (count === 0) return null;

  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 p-2">
      <span className="text-xs uppercase text-slate-400">Enemy Hand</span>
      <div className="flex gap-1">
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            className="flex aspect-[2/3] w-10 items-center justify-center rounded-md border-2 border-slate-600 bg-slate-800 text-lg"
          >
            🐈‍⬛
          </div>
        ))}
      </div>
    </div>
  );
}
