import type { SpecialCard, SpecialCardType } from '../../types/game';

const TYPE_STYLES: Record<SpecialCardType, { icon: string; border: string; bg: string }> = {
  attack: { icon: '⚔️', border: 'border-rose-400', bg: 'bg-rose-950' },
  defend: { icon: '🛡️', border: 'border-sky-400', bg: 'bg-sky-950' },
  heal: { icon: '💊', border: 'border-emerald-400', bg: 'bg-emerald-950' },
  debuff: { icon: '😾', border: 'border-fuchsia-400', bg: 'bg-fuchsia-950' },
  stun: { icon: '💫', border: 'border-amber-400', bg: 'bg-amber-950' },
  draw: { icon: '🃏', border: 'border-cyan-400', bg: 'bg-cyan-950' },
  unshield: { icon: '🔓', border: 'border-orange-400', bg: 'bg-orange-950' },
  discard: { icon: '🗑️', border: 'border-slate-400', bg: 'bg-slate-950' },
  rally: { icon: '🎏', border: 'border-indigo-400', bg: 'bg-indigo-950' },
  curse: { icon: '👹', border: 'border-violet-400', bg: 'bg-violet-950' },
  cleanse: { icon: '✨', border: 'border-teal-400', bg: 'bg-teal-400' },
  purge: { icon: '🔥', border: 'border-red-400', bg: 'bg-red-950' },
};

interface SpecialCardFaceProps {
  card: SpecialCard;
  variant: 'full' | 'compact';
}

export function SpecialCardFace({ card, variant }: SpecialCardFaceProps) {
  const styles = TYPE_STYLES[card.type];
  const isFull = variant === 'full';

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-lg border-2 shadow-lg ${styles.border} ${
        styles.bg
      } ${isFull ? 'w-40' : 'w-24'}`}
    >
      <div
        className={`flex w-full items-center justify-center ${
          isFull ? 'h-24 text-4xl' : 'h-14 text-2xl'
        }`}
      >
        {styles.icon}
      </div>
      <div className={`flex flex-col items-center gap-1 text-center ${isFull ? 'p-2' : 'p-1'}`}>
        <span
          className={`w-full truncate font-semibold text-white ${isFull ? 'text-sm' : 'text-xs'}`}
        >
          {card.name}
        </span>
        <span className={`text-slate-200 ${isFull ? 'text-xs' : 'text-[10px]'}`}>{card.value}</span>
        {isFull && <p className="text-[11px] leading-snug text-slate-300">{card.description}</p>}
      </div>
    </div>
  );
}
