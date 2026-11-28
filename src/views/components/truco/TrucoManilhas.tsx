import { ArrowRight } from 'lucide-react';

import { getManilhaRank } from '@app/helpers/truco-logic';
import { cardName } from '@app/helpers/truco-seats';
import {
  FIXED_MANILHA_CARDS,
  TRUCO_SUITS,
  TRUCO_VARIANTS,
} from '@app/helpers/truco-variants';
import {
  TrucoCard,
  TrucoRank,
  TrucoSuit,
  TrucoVariantId,
} from '@app/types/truco';
import { cn } from '@app/utils';
import { PlayingCard } from '@views/components/truco/PlayingCard';

const SUIT_NAMES: Record<TrucoSuit, string> = {
  paus: 'Zap',
  copas: 'Copas',
  espadas: 'Espadilha',
  ouros: 'Pica-fumo',
};

/** Strongest suit first: paus, copas, espadas, ouros. */
const SUITS_STRONGEST_FIRST = [...TRUCO_SUITS].reverse();

function card(rank: TrucoRank, suit: TrucoSuit): TrucoCard {
  return { id: `${rank}-${suit}`, rank, suit };
}

type TrucoManilhasProps = {
  variantId: TrucoVariantId;
  vira: TrucoCard | null;
  /** Cards the player can see in their hand (empty in a blind hand). */
  hand: TrucoCard[];
};

export function TrucoManilhas({ variantId, vira, hand }: TrucoManilhasProps) {
  const variant = TRUCO_VARIANTS[variantId];
  const held = new Set(hand.map(({ id }) => id));
  const manilhaRank = getManilhaRank(variantId, vira);

  /** Marks the card with the manilha ring when the player holds it. */
  const miniCard = (example: TrucoCard, mark = true) => (
    <PlayingCard
      key={example.id}
      card={example}
      size="sm"
      manilha={mark && held.has(example.id)}
      label={cardName(example)}
    />
  );

  return (
    <section className="w-full rounded-xl bg-blue-100 px-4 py-3 text-sm text-gray-100">
      <h2 className="font-semibold text-white">
        Manilhas
        {manilhaRank && (
          <span className="ml-2 font-normal text-amber-300">
            · nesta mão: {manilhaRank}
          </span>
        )}
      </h2>

      {variant.manilha === 'fixed' ? (
        <ol className="mt-3 flex flex-col gap-1">
          {[...FIXED_MANILHA_CARDS].reverse().map((manilha) => {
            const active = held.has(manilha.id);

            return (
              <li
                key={manilha.id}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-lg px-3 py-1.5',
                  active && 'bg-amber-300/15 ring-1 ring-amber-300',
                )}
              >
                <span
                  className={cn(
                    'font-semibold',
                    active ? 'text-amber-300' : 'text-white',
                  )}
                >
                  {SUIT_NAMES[manilha.suit]}
                </span>
                {miniCard(manilha)}
              </li>
            );
          })}
        </ol>
      ) : (
        <ol className="mt-3 flex flex-col gap-1">
          {variant.ranks.map((rank) => {
            const active = vira?.rank === rank;
            const turned = active && vira ? vira : card(rank, 'ouros');
            const next = getManilhaRank(variantId, turned) as TrucoRank;

            return (
              <li
                key={rank}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-lg px-3 py-1.5',
                  active && 'bg-amber-300/15 ring-1 ring-amber-300',
                )}
              >
                <span
                  className={cn(
                    'font-semibold',
                    active ? 'text-amber-300' : 'text-white',
                  )}
                >
                  Vira {rank}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <PlayingCard
                    card={turned}
                    size="sm"
                    label={`Vira: ${cardName(turned)}`}
                  />
                  <ArrowRight className="mx-1 h-4 w-4 text-gray-100" />
                  {SUITS_STRONGEST_FIRST.map((suit) =>
                    miniCard(card(next, suit), active),
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
