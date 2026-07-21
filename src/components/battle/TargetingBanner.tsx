import type { SpecialCard } from '../../types/game';
import { targetingInstruction } from './targeting';

interface TargetingBannerProps {
  special: SpecialCard;
  onSkip: () => void;
  onCancel: () => void;
}

export function TargetingBanner({ special, onSkip, onCancel }: TargetingBannerProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400 bg-slate-800 p-3 text-white">
      <span className="text-sm">
        <span className="font-semibold text-amber-300">{special.name}</span> —{' '}
        {targetingInstruction(special.type)}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onSkip}
          className="rounded-lg border border-slate-600 bg-slate-700 px-3 py-1 text-sm font-semibold hover:bg-slate-600"
        >
          Play with no target
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-600 px-3 py-1 text-sm font-semibold hover:bg-slate-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
