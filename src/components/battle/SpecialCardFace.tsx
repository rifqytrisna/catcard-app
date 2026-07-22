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
  cleanse: { icon: '✨', border: 'border-teal-400', bg: 'bg-teal-950' },
  purge: { icon: '🔥', border: 'border-red-400', bg: 'bg-red-950' },
};

// Per-card icon overrides for cards whose name suggests a more specific icon
// than their shared type default (e.g. multiple 'attack' cards that shouldn't
// all show the same crossed-swords icon).
const ICON_OVERRIDES: Partial<Record<string, string>> = {
  'special-cakar-maut': '💢',
  'special-cakar-ganda': '🐾',
  'special-gigitan-kilat': '🦷',
  'special-vitamin-super': '💉',
  'special-susu-hangat': '🥛',
};

interface SpecialCardFaceProps {
  card: SpecialCard;
  variant: 'full' | 'compact';
}

export function SpecialCardFace({ card, variant }: SpecialCardFaceProps) {
  const styles = TYPE_STYLES[card.type];
  const icon = ICON_OVERRIDES[card.id] ?? styles.icon;
  const isFull = variant === 'full';

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg border-2 shadow-lg ${
        styles.border
      } ${styles.bg} ${isFull ? 'w-40' : 'w-24'}`}
    >
      <div
        className={`absolute inset-0 flex items-center justify-center ${
          isFull ? 'text-4xl' : 'text-2xl'
        }`}
      >
        {icon}
      </div>
      <div
        className={`absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent text-center ${
          isFull ? 'p-2 pt-6' : 'p-1 pt-4'
        }`}
      >
        <span
          className={`w-full truncate font-semibold text-white ${isFull ? 'text-sm' : 'text-xs'}`}
        >
          {card.name}
        </span>
        <span className={`text-slate-200 ${isFull ? 'text-xs' : 'text-[10px]'}`}>{card.value}</span>
        {isFull && (
          <p className="min-h-[3rem] text-[11px] leading-snug text-slate-300">{card.description}</p>
        )}
      </div>
    </div>
  );
}
