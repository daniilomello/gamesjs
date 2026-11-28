import { RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';

import { cardName, SUIT_SYMBOLS } from '@app/helpers/solitaire-cards';
import { dealsLeft, SPIDER_RUNS } from '@app/helpers/solitaire-logic';
import {
  PileRef,
  SolitaireCard as SolitaireCardType,
  SolitaireSelection,
  SolitaireState,
} from '@app/types/solitaire';
import { cn } from '@app/utils';

import { CardSlot, SolitaireCard } from './SolitaireCard';

type BoardProps = {
  state: SolitaireState;
  selection: SolitaireSelection | null;
  peekAll: boolean;
  isTarget: (ref: PileRef) => boolean;
  onPileClick: (ref: PileRef, cardIndex: number | null) => void;
  onStockClick: () => void;
};

const CARD_MOTION = { type: 'tween', duration: 0.18, ease: 'easeOut' } as const;

const pileButton =
  'relative block w-full rounded-[9%/6.5%] outline-none focus-visible:ring-2 focus-visible:ring-white';

/** Index of the first selected card in this pile, `null` when none is. */
function selectedFrom(
  selection: SolitaireSelection | null,
  ref: PileRef,
): number | null {
  if (!selection || selection.from.kind !== ref.kind) return null;
  if (ref.kind !== 'waste' && selection.from.kind !== 'waste') {
    if (selection.from.index !== ref.index) return null;
  }
  return selection.cardIndex;
}

function cardLabel(card: SolitaireCardType): string {
  return card.faceUp ? cardName(card) : 'Carta virada';
}

type ColumnProps = Omit<BoardProps, 'state' | 'onStockClick'> & {
  cards: SolitaireCardType[];
  index: number;
  /** Shown in the outline of an empty column. */
  emptyLabel: string | null;
};

function TableauColumn({
  cards,
  index,
  emptyLabel,
  selection,
  peekAll,
  isTarget,
  onPileClick,
}: ColumnProps) {
  const ref: PileRef = { kind: 'tableau', index };
  const target = isTarget(ref);
  const from = selectedFrom(selection, ref);
  // Long columns squeeze their face-up cards so the board stays on screen.
  const faceUpGap = cards.length > 16 ? -108 : -100;

  if (cards.length === 0) {
    return (
      <button
        type="button"
        aria-label={`Coluna ${index + 1} vazia`}
        onClick={() => onPileClick(ref, null)}
        className={pileButton}
      >
        <CardSlot label={emptyLabel} target={target} />
      </button>
    );
  }

  return (
    <div className="flex flex-col">
      {cards.map((card, cardIndex) => {
        const previous = cards[cardIndex - 1];
        let marginTop = 0;
        if (previous) marginTop = previous.faceUp ? faceUpGap : -122;

        return (
          <motion.button
            key={card.id}
            layoutId={card.id}
            transition={CARD_MOTION}
            type="button"
            aria-label={cardLabel(card)}
            onClick={() => onPileClick(ref, cardIndex)}
            // Percent margins follow the column width, as the card height does.
            style={{ marginTop: `${marginTop}%` }}
            className={pileButton}
          >
            <SolitaireCard
              card={card}
              peek={peekAll}
              selected={from !== null && cardIndex >= from}
              target={target && cardIndex === cards.length - 1}
            />
          </motion.button>
        );
      })}
    </div>
  );
}

type StockProps = {
  state: SolitaireState;
  peekAll: boolean;
  onStockClick: () => void;
};

function StockPile({ state, peekAll, onStockClick }: StockProps) {
  const spider = state.options.modeId === 'spider';
  const top = state.stock[state.stock.length - 1];
  const count = spider ? dealsLeft(state) : state.stock.length;
  let label = `Monte, ${count} ${count === 1 ? 'carta' : 'cartas'}`;
  if (spider) {
    label = `Distribuir uma carta em cada coluna, ${count} ${count === 1 ? 'distribuição restante' : 'distribuições restantes'}`;
  } else if (!top) {
    label = 'Recolocar o descarte no monte';
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={spider ? 'Distribuir' : undefined}
      onClick={onStockClick}
      disabled={!top && (spider || state.waste.length === 0)}
      className={cn(pileButton, 'disabled:cursor-default')}
    >
      {top ? (
        <>
          {/* A second card peeking out makes the stack read as a pile. */}
          {state.stock.length > 1 && (
            <span className="absolute inset-0 translate-x-[5%] translate-y-[4%] rounded-[9%/6.5%] bg-fuchsia-950 shadow-md" />
          )}
          <SolitaireCard card={top} peek={peekAll} />
          <span className="absolute -right-1 -top-1 min-w-[1.4rem] rounded-full bg-blue-200 px-1 text-[11px] font-semibold leading-5 text-white ring-1 ring-pink sm:text-xs">
            {count}
          </span>
        </>
      ) : (
        <CardSlot
          label={
            !spider && state.waste.length > 0 ? (
              <RotateCcw className="h-[1em] w-[1em]" />
            ) : null
          }
        />
      )}
    </button>
  );
}

function WastePile({
  state,
  selection,
  onPileClick,
}: Pick<BoardProps, 'state' | 'selection' | 'onPileClick'>) {
  const ref: PileRef = { kind: 'waste' };
  const fan = state.waste.slice(-Math.max(1, state.wasteFan));
  const topIndex = state.waste.length - 1;
  const selected = selectedFrom(selection, ref) === topIndex;

  return (
    <div className="relative">
      <CardSlot className="border-transparent bg-transparent" />
      {fan.map((card, index) => {
        const isTop = index === fan.length - 1;
        const offset = `${index * 34}%`;

        return (
          <motion.button
            key={card.id}
            layoutId={card.id}
            transition={CARD_MOTION}
            type="button"
            aria-label={isTop ? cardLabel(card) : undefined}
            disabled={!isTop}
            tabIndex={isTop ? 0 : -1}
            onClick={() => onPileClick(ref, topIndex)}
            style={{ left: offset, right: `-${offset}` }}
            className={cn(pileButton, 'absolute top-0 disabled:cursor-default')}
          >
            <SolitaireCard card={card} selected={isTop && selected} />
          </motion.button>
        );
      })}
    </div>
  );
}

function KlondikeBoard(props: BoardProps) {
  const { state, selection, peekAll, isTarget, onPileClick, onStockClick } =
    props;

  return (
    <div className="flex w-full max-w-xl flex-col gap-4 sm:gap-6">
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        <StockPile
          state={state}
          peekAll={peekAll}
          onStockClick={onStockClick}
        />
        <WastePile
          state={state}
          selection={selection}
          onPileClick={onPileClick}
        />
        <div />
        {state.foundations.map((pile, index) => {
          const ref: PileRef = { kind: 'foundation', index };
          const top = pile[pile.length - 1];
          const target = isTarget(ref);

          return (
            <button
              // Foundations never move, so their position is their identity.
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              type="button"
              aria-label={
                top ? `Fundação com ${cardName(top)}` : 'Fundação vazia'
              }
              onClick={() => onPileClick(ref, top ? pile.length - 1 : null)}
              className={pileButton}
            >
              <CardSlot label="A" target={target} />
              {top && (
                <motion.div
                  key={top.id}
                  layoutId={top.id}
                  transition={CARD_MOTION}
                  className="absolute inset-0"
                >
                  <SolitaireCard
                    card={top}
                    target={target}
                    selected={selectedFrom(selection, ref) === pile.length - 1}
                  />
                </motion.div>
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-7 items-start gap-1 sm:gap-2">
        {state.tableau.map((cards, index) => (
          <TableauColumn
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            cards={cards}
            index={index}
            emptyLabel="K"
            selection={selection}
            peekAll={peekAll}
            isTarget={isTarget}
            onPileClick={onPileClick}
          />
        ))}
      </div>
    </div>
  );
}

function SpiderBoard(props: BoardProps) {
  const { state, selection, peekAll, isTarget, onPileClick, onStockClick } =
    props;

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 sm:gap-6">
      <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
        {Array.from({ length: SPIDER_RUNS }, (_, index) => {
          const run = state.foundations[index];
          const king = run?.[0];

          return king ? (
            <motion.div
              key={king.id}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              aria-label={`Sequência de ${king.suit} completa`}
              role="img"
            >
              <SolitaireCard card={king} />
            </motion.div>
          ) : (
            <CardSlot
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              className="border-gray-200/40 bg-transparent"
            />
          );
        })}
        <div />
        <StockPile
          state={state}
          peekAll={peekAll}
          onStockClick={onStockClick}
        />
      </div>

      <div className="grid grid-cols-10 items-start gap-1 sm:gap-1.5">
        {state.tableau.map((cards, index) => (
          <TableauColumn
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            cards={cards}
            index={index}
            emptyLabel={null}
            selection={selection}
            peekAll={peekAll}
            isTarget={isTarget}
            onPileClick={onPileClick}
          />
        ))}
      </div>

      <p className="text-center text-xs text-gray-100">
        {state.foundations.length} de {SPIDER_RUNS} sequências completas
        {state.foundations.length > 0 &&
          ` · ${state.foundations.map((run) => SUIT_SYMBOLS[run[0].suit]).join(' ')}`}
      </p>
    </div>
  );
}

export function SolitaireBoard(props: BoardProps) {
  const { state } = props;

  return (
    <div className="flex w-full justify-center">
      {state.options.modeId === 'klondike' ? (
        <KlondikeBoard {...props} />
      ) : (
        <SpiderBoard {...props} />
      )}
    </div>
  );
}
