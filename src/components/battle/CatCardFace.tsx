import { useState } from 'react';
import type { CatCard, Rarity, Row } from '../../types/game';

const RARITY_STYLES: Record<Rarity, { text: string; glow: string }> = {
  common: { text: 'text-slate-400', glow: 'shadow-slate-500/30' },
  uncommon: { text: 'text-sky-400', glow: 'shadow-sky-400/40' },
  epic: { text: 'text-fuchsia-400', glow: 'shadow-fuchsia-400/40' },
  legendary: { text: 'text-amber-400', glow: 'shadow-amber-400/50' },
};

const ROW_ICON: Record<Row, string> = {
  indoor: '🏠',
  outdoor: '🌳',
};

interface CatCardFaceProps {
  card: CatCard;
  power: number;
  variant: 'full' | 'compact';
  selected?: boolean;
}

export function CatCardFace({ card, power, variant, selected = false }: CatCardFaceProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const styles = RARITY_STYLES[card.rarity];
  const isFull = variant === 'full';
  const showImage = card.imageUrl !== '' && !imgFailed;

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-slate-900 shadow-lg ${
        styles.glow
      } ${selected ? 'border-2 border-emerald-400' : ''} ${isFull ? 'w-40' : 'w-24'}`}
    >
      {showImage ? (
        <img
          src={card.imageUrl}
          alt={card.name}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label="No image available"
          className={`absolute inset-0 flex items-center justify-center ${
            isFull ? 'text-4xl' : 'text-2xl'
          }`}
        >
          🐾
        </div>
      )}
      <div
        className={`absolute inset-y-0 left-0 flex flex-col items-center justify-start ${
          isFull ? 'gap-1.5 p-1.5' : 'gap-1 p-1'
        }`}
      >
        <span
          title="Power"
          className={`flex items-center justify-center rounded-full border border-white/40 bg-slate-900/90 font-bold text-white ${
            isFull ? 'h-7 w-7 text-sm' : 'h-[18px] w-[18px] text-[9px]'
          }`}
        >
          {power}
        </span>
        <span
          title={card.row}
          className={`flex items-center justify-center rounded-full border border-white/30 bg-slate-900/80 ${
            isFull ? 'h-6 w-6 text-sm' : 'h-4 w-4 text-[9px]'
          }`}
        >
          {ROW_ICON[card.row]}
        </span>
        <span
          title="Speed"
          className={`flex items-center justify-center rounded-full border border-white/30 bg-slate-900/80 text-slate-200 ${
            isFull ? 'h-6 w-6 text-[10px]' : 'h-4 w-4 text-[8px]'
          }`}
        >
          ⚡{card.speed}
        </span>
        {card.fusionLevel ? (
          <span
            title={`Fusion level ${card.fusionLevel}`}
            className={`flex items-center justify-center rounded-full border border-amber-300/60 bg-amber-500/20 font-bold text-amber-300 ${
              isFull ? 'h-6 w-6 text-[10px]' : 'h-4 w-4 text-[8px]'
            }`}
          >
            ✦{card.fusionLevel}
          </span>
        ) : null}
      </div>
      <span
        title={card.rarity}
        className={`absolute right-0 top-0 flex items-center justify-center rounded-full border border-white/40 bg-slate-900/90 font-bold ${
          styles.text
        } ${isFull ? 'm-1.5 h-6 w-6 text-sm' : 'm-1 h-4 w-4 text-[8px]'}`}
      >
        ♦
      </span>
      <div
        className={`absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-gradient-to-t from-slate-900/95 via-slate-900/70 to-transparent text-center ${
          isFull ? 'p-2 pt-6' : 'p-1 pt-4'
        }`}
      >
        <span
          className={`w-full truncate font-semibold text-white ${isFull ? 'text-sm' : 'text-xs'}`}
        >
          {card.name}
        </span>
        {isFull ? (
          <p className="line-clamp-2 w-full text-[10px] italic leading-tight text-slate-300">
            {card.description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
