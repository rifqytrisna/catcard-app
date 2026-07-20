interface RoundStatusBarProps {
  stageName: string;
  roundsWonPlayer: number;
  roundsWonEnemy: number;
  coins: number;
}

export function RoundStatusBar({
  stageName,
  roundsWonPlayer,
  roundsWonEnemy,
  coins,
}: RoundStatusBarProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-white">
      <span className="font-bold">{stageName}</span>
      <div className="flex gap-4 text-sm">
        <span>You: {roundsWonPlayer}</span>
        <span>Enemy: {roundsWonEnemy}</span>
      </div>
      <span className="flex items-center gap-1 text-amber-300">
        🏆 <span>{coins}</span>
      </span>
    </div>
  );
}
