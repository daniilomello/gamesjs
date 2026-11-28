/* eslint-disable react/require-default-props */
import { Diamond } from 'lucide-react';
import { ReactNode } from 'react';

import { isRed, rankLabel, SUIT_SYMBOLS } from '@app/helpers/solitaire-cards';
import { SolitaireCard as SolitaireCardType } from '@app/types/solitaire';
import { cn } from '@app/utils';

type SolitaireCardProps = {
  card: SolitaireCardType;
  /** Shows a face-down card face up, faded (the "O" hack). */
  peek?: boolean;
  selected?: boolean;
  /** The pile accepts the cards picked up. */
  target?: boolean;
};

/**
 * A card that fills the width of its slot, 5:7. Text sizes follow the card
 * width (`cqw`), so the same card works in 7 or 10 columns, desktop or phone.
 */
export function SolitaireCard({
  card,
  peek = false,
  selected = false,
  target = false,
}: SolitaireCardProps) {
  const showFace = card.faceUp || peek;
  const symbol = SUIT_SYMBOLS[card.suit];

  return (
    <div
      className={cn(
        'relative aspect-[5/7] w-full select-none rounded-[9%/6.5%] border shadow-md shadow-black/40 transition-[box-shadow,transform] duration-150 [container-type:inline-size]',
        showFace
          ? 'border-slate-300 bg-white'
          : 'border-white/20 bg-gradient-to-br from-pink to-fuchsia-900',
        showFace && (isRed(card.suit) ? 'text-rose-600' : 'text-slate-900'),
        !card.faceUp && peek && 'bg-slate-200 opacity-70',
        target && 'ring-2 ring-pink/70',
        selected && '-translate-y-[4%] ring-[3px] ring-amber-400',
      )}
    >
      {showFace ? (
        <>
          <span className="absolute left-[7%] top-[3%] flex items-baseline gap-[2%] text-[30cqw] font-bold leading-none tracking-tighter">
            {rankLabel(card.rank)}
            <span className="text-[0.8em]">{symbol}</span>
          </span>
          <span className="absolute inset-x-0 bottom-[8%] text-center text-[58cqw] leading-none">
            {symbol}
          </span>
        </>
      ) : (
        <span className="absolute inset-[7%] flex items-center justify-center rounded-[6%] border border-white/25 bg-[radial-gradient(circle,rgba(255,255,255,0.12)_1px,transparent_1.5px)] bg-[length:16%_11%]">
          <Diamond className="h-[34%] w-[34%] text-white/50" />
        </span>
      )}
    </div>
  );
}

type CardSlotProps = {
  label?: ReactNode;
  target?: boolean;
  className?: string;
};

/** Outline where a pile goes when it has no cards. */
export function CardSlot({ label, target = false, className }: CardSlotProps) {
  return (
    <div
      className={cn(
        'flex aspect-[5/7] w-full items-center justify-center rounded-[9%/6.5%] border-2 border-dashed border-gray-200 bg-blue-100/60 font-bold text-gray-200 [container-type:inline-size]',
        target && 'border-pink/80 text-pink/80',
        className,
      )}
    >
      <span className="flex items-center justify-center text-[34cqw] leading-none">
        {label}
      </span>
    </div>
  );
}
