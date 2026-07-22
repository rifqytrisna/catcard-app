import { useState } from 'react';
import type { CatCard, Rarity, Row } from '../../types/game';

const RARITY_STYLES: Record<Rarity, { border: string; glow: string }> = {
  common: { border: 'border-slate-500', glow: 'shadow-slate-500/30' },
  uncommon: { border: 'border-sky-400', glow: 'shadow-sky-400/40' },
  epic: { border: 'border-fuchsia-400', glow: 'shadow-fuchsia-400/40' },
  legendary: { border: 'border-amber-400', glow: 'shadow-amber-400/50' },
};

const ROW_ICON: Record<Row, string> = {
  indoor: '🏠',
  outdoor: '🌳',
};

interface CatCardFaceProps {
  card: CatCard;
  power: number;
  variant: 'full' | 'compact';
}

export function CatCardFace({ card, power, variant }: CatCardFaceProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const styles = RARITY_STYLES[card.rarity];
  const isFull = variant === 'full';
  const showImage = card.imageUrl !== '' && !imgFailed;

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg border-2 bg-slate-900 shadow-lg ${
        styles.border
      } ${styles.glow} ${isFull ? 'w-40' : 'w-24'}`}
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
        className={`absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-gradient-to-t from-slate-900/95 via-slate-900/70 to-transparent text-center ${
          isFull ? 'p-2 pt-6' : 'p-1 pt-4'
        }`}
      >
        <span
          className={`w-full truncate font-semibold text-white ${isFull ? 'text-sm' : 'text-xs'}`}
        >
          {card.name}
        </span>
        <div
          className={`flex items-center justify-center gap-2 text-slate-200 ${
            isFull ? 'text-xs' : 'text-[10px]'
          }`}
        >
          <span title="Power">💪🏻 {power}</span>
          <span title="Speed">⚡ {card.speed}</span>
          <span title={card.row}>{ROW_ICON[card.row]}</span>
        </div>
      </div>
    </div>
  );
}
