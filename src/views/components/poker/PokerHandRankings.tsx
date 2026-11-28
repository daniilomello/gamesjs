import { cardName, HAND_CATEGORIES } from '@app/helpers/poker-cards';
import { PokerCard as PokerCardType, PokerSuit } from '@app/types/poker';
import { cn } from '@app/utils';
import { PokerCard } from '@views/components/poker/PokerCard';

const SUITS: Record<string, PokerSuit> = {
  e: 'espadas',
  c: 'copas',
  p: 'paus',
  o: 'ouros',
};

const RANKS: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 };

/** Builds cards from a compact notation like "Ae Kc 10p" (rank + suit initial). */
function cards(notation: string): PokerCardType[] {
  return notation.split(' ').map((code) => {
    const rankCode = code.slice(0, -1);
    const suit = SUITS[code.slice(-1)];
    const rank = RANKS[rankCode] ?? Number(rankCode);

    return { id: `${rank}-${suit}`, rank, suit };
  });
}

/** One example hand per category, in the same order as HAND_CATEGORIES. */
const EXAMPLES = [
  cards('Ae Jo 8p 6c 2e'),
  cards('Ke Kc 9o 7p 3e'),
  cards('Qe Qo 5p 5c 9e'),
  cards('8e 8c 8o Kp 4e'),
  cards('9p 8o 7e 6c 5p'),
  cards('Ac Jc 9c 6c 3c'),
  cards('10e 10c 10o 4p 4e'),
  cards('Je Jc Jo Jp 7e'),
  cards('9e 8e 7e 6e 5e'),
  cards('Ao Ko Qo Jo 10o'),
];

type PokerHandRankingsProps = {
  /** Category of the hand the player holds right now, if any. */
  activeCategory: number | null;
};

export function PokerHandRankings({ activeCategory }: PokerHandRankingsProps) {
  const rankings = HAND_CATEGORIES.map((name, category) => ({
    name,
    category,
    example: EXAMPLES[category],
  })).reverse();

  return (
    <section className="w-full rounded-xl bg-blue-100 px-4 py-3 text-sm text-gray-100">
      <h2 className="font-semibold text-white">
        Ranking das mãos
        {activeCategory !== null && (
          <span className="ml-2 font-normal text-amber-300">
            · você tem {HAND_CATEGORIES[activeCategory]}
          </span>
        )}
      </h2>
      <ol className="mt-3 flex flex-col gap-1">
        {rankings.map(({ name, category, example }) => {
          const active = category === activeCategory;

          return (
            <li
              key={name}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'flex items-center justify-between gap-3 rounded-lg px-3 py-1.5 transition-colors',
                active && 'bg-amber-300/15 ring-1 ring-amber-300',
              )}
            >
              <span
                className={cn(
                  'font-semibold',
                  active ? 'text-amber-300' : 'text-white',
                )}
              >
                {name}
              </span>
              <div className="flex shrink-0 gap-1">
                {example.map((card) => (
                  <PokerCard
                    key={card.id}
                    card={card}
                    size="sm"
                    label={cardName(card)}
                  />
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
