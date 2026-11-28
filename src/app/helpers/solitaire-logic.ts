import {
  PileRef,
  SolitaireCard,
  SolitaireOptions,
  SolitaireSelection,
  SolitaireState,
} from '@app/types/solitaire';

import {
  ACE,
  createDeck,
  createSpiderDeck,
  isRed,
  KING,
  shuffle,
} from './solitaire-cards';

type Random = () => number;

export const KLONDIKE_COLUMNS = 7;
export const SPIDER_COLUMNS = 10;
/** Completed runs needed to win a Spider game. */
export const SPIDER_RUNS = 8;
const SPIDER_START_SCORE = 500;

const POINTS = {
  wasteToTableau: 5,
  toFoundation: 10,
  flip: 5,
  fromFoundation: -15,
  recycleDrawOne: -20,
  spiderMove: -1,
  spiderRun: 100,
};

function last<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}

function faceUp(card: SolitaireCard): SolitaireCard {
  return card.faceUp ? card : { ...card, faceUp: true };
}

function faceDown(card: SolitaireCard): SolitaireCard {
  return card.faceUp ? { ...card, faceUp: false } : card;
}

function samePile(a: PileRef, b: PileRef): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'waste' || b.kind === 'waste') return true;
  return a.index === b.index;
}

export function isSameSelection(
  a: SolitaireSelection | null,
  b: SolitaireSelection | null,
): boolean {
  return !!a && !!b && samePile(a.from, b.from) && a.cardIndex === b.cardIndex;
}

function deal(
  deck: SolitaireCard[],
  heights: number[],
): { tableau: SolitaireCard[][]; stock: SolitaireCard[] } {
  let next = 0;
  const tableau = heights.map((height) => {
    const column = deck.slice(next, next + height);
    next += height;
    return column.map((card, index) =>
      index === column.length - 1 ? faceUp(card) : card,
    );
  });

  return { tableau, stock: deck.slice(next) };
}

export function createGame(
  options: SolitaireOptions,
  random: Random = Math.random,
): SolitaireState {
  const base = {
    options,
    waste: [],
    wasteFan: 0,
    moves: 0,
    recycles: 0,
    won: false,
  };

  if (options.modeId === 'klondike') {
    const deck = shuffle(createDeck(), random);
    const heights = Array.from({ length: KLONDIKE_COLUMNS }, (_, i) => i + 1);

    return {
      ...base,
      ...deal(deck, heights),
      foundations: [[], [], [], []],
      score: 0,
    };
  }

  // 54 cards on the table (6 in the first 4 columns, 5 in the rest), 50 in the stock.
  const deck = shuffle(createSpiderDeck(options.suits), random);
  const heights = Array.from({ length: SPIDER_COLUMNS }, (_, i) =>
    i < 4 ? 6 : 5,
  );

  return {
    ...base,
    ...deal(deck, heights),
    foundations: [],
    score: SPIDER_START_SCORE,
  };
}

export function pileCards(
  state: SolitaireState,
  ref: PileRef,
): SolitaireCard[] {
  if (ref.kind === 'waste') return state.waste;
  if (ref.kind === 'foundation') return state.foundations[ref.index] ?? [];
  return state.tableau[ref.index] ?? [];
}

/** Whether `cards` can travel together: a run built down by the mode's rules. */
function isMovableRun(state: SolitaireState, cards: SolitaireCard[]): boolean {
  const spider = state.options.modeId === 'spider';

  return cards.every((card, index) => {
    if (!card.faceUp) return false;
    if (index === 0) return true;

    const below = cards[index - 1];
    if (below.rank !== card.rank + 1) return false;
    return spider
      ? below.suit === card.suit
      : isRed(below.suit) !== isRed(card.suit);
  });
}

export function canPickUp(
  state: SolitaireState,
  ref: PileRef,
  cardIndex: number,
): boolean {
  if (state.won) return false;

  const cards = pileCards(state, ref);
  if (cardIndex < 0 || cardIndex >= cards.length) return false;

  // Only the top card leaves the waste or a foundation.
  if (ref.kind !== 'tableau') {
    return (
      cardIndex === cards.length - 1 &&
      (ref.kind === 'waste' || state.options.modeId === 'klondike')
    );
  }

  return isMovableRun(state, cards.slice(cardIndex));
}

function canDropCards(
  state: SolitaireState,
  moving: SolitaireCard[],
  to: PileRef,
): boolean {
  const first = moving[0];
  if (!first || to.kind === 'waste') return false;

  const target = pileCards(state, to);
  const top = last(target);

  if (to.kind === 'foundation') {
    if (state.options.modeId !== 'klondike' || moving.length !== 1) {
      return false;
    }
    if (!top) return first.rank === ACE;
    return top.suit === first.suit && top.rank + 1 === first.rank;
  }

  if (!top) {
    return state.options.modeId === 'spider' || first.rank === KING;
  }
  if (!top.faceUp || top.rank !== first.rank + 1) return false;
  return (
    state.options.modeId === 'spider' || isRed(top.suit) !== isRed(first.suit)
  );
}

export function canDrop(
  state: SolitaireState,
  selection: SolitaireSelection,
  to: PileRef,
): boolean {
  if (samePile(selection.from, to)) return false;
  if (!canPickUp(state, selection.from, selection.cardIndex)) return false;

  const moving = pileCards(state, selection.from).slice(selection.cardIndex);
  return canDropCards(state, moving, to);
}

/** Turns up the top card of every column that ends face down. */
function flipTops(tableau: SolitaireCard[][]): {
  tableau: SolitaireCard[][];
  flipped: number;
} {
  let flipped = 0;
  const next = tableau.map((column) => {
    const top = last(column);
    if (!top || top.faceUp) return column;

    flipped += 1;
    return [...column.slice(0, -1), faceUp(top)];
  });

  return { tableau: next, flipped };
}

function isCompleteRun(cards: SolitaireCard[]): boolean {
  return (
    cards.length === KING &&
    cards.every(
      (card, index) =>
        card.faceUp &&
        card.suit === cards[0].suit &&
        card.rank === KING - index,
    )
  );
}

/** Spider: takes every finished king-to-ace run off the table. */
function clearRuns(state: SolitaireState): SolitaireState {
  if (state.options.modeId !== 'spider') return state;

  const runs: SolitaireCard[][] = [];
  const tableau = state.tableau.map((column) => {
    const tail = column.slice(-KING);
    if (!isCompleteRun(tail)) return column;

    runs.push(tail);
    return column.slice(0, -KING);
  });
  if (runs.length === 0) return state;

  const foundations = [...state.foundations, ...runs];

  return {
    ...state,
    tableau: flipTops(tableau).tableau,
    foundations,
    score: state.score + runs.length * POINTS.spiderRun,
    won: foundations.length >= SPIDER_RUNS,
  };
}

function isKlondikeWon(foundations: SolitaireCard[][]): boolean {
  return foundations.every((pile) => pile.length === KING);
}

function klondikePoints(from: PileRef, to: PileRef): number {
  if (to.kind === 'foundation') {
    return from.kind === 'foundation' ? 0 : POINTS.toFoundation;
  }
  if (from.kind === 'waste') return POINTS.wasteToTableau;
  if (from.kind === 'foundation') return POINTS.fromFoundation;
  return 0;
}

/** Moves the selected cards onto `to`; `null` when the move breaks the rules. */
export function moveCards(
  state: SolitaireState,
  selection: SolitaireSelection,
  to: PileRef,
): SolitaireState | null {
  if (!canDrop(state, selection, to)) return null;

  const { from, cardIndex } = selection;
  const moving = pileCards(state, from).slice(cardIndex);
  const remaining = pileCards(state, from).slice(0, cardIndex);

  let tableau = [...state.tableau];
  const foundations = [...state.foundations];
  let { waste, wasteFan } = state;

  if (from.kind === 'waste') {
    waste = remaining;
    wasteFan = waste.length === 0 ? 0 : Math.max(1, wasteFan - 1);
  } else if (from.kind === 'foundation') {
    foundations[from.index] = remaining;
  } else {
    tableau[from.index] = remaining;
  }

  if (to.kind === 'foundation') {
    foundations[to.index] = [...foundations[to.index], ...moving];
  } else if (to.kind === 'tableau') {
    tableau[to.index] = [...tableau[to.index], ...moving];
  }

  const flip = flipTops(tableau);
  tableau = flip.tableau;

  const spider = state.options.modeId === 'spider';
  const points = spider
    ? POINTS.spiderMove
    : klondikePoints(from, to) + flip.flipped * POINTS.flip;

  const next: SolitaireState = {
    ...state,
    tableau,
    foundations,
    waste,
    wasteFan,
    score: Math.max(0, state.score + points),
    moves: state.moves + 1,
    won: !spider && isKlondikeWon(foundations),
  };

  return clearRuns(next);
}

/** Spider can't deal while a column is empty. */
export function isDealBlocked(state: SolitaireState): boolean {
  return (
    state.options.modeId === 'spider' &&
    state.stock.length > 0 &&
    state.tableau.some((column) => column.length === 0)
  );
}

/** Clicking the stock: turns cards to the waste, recycles it, or deals a row (Spider). */
export function drawStock(state: SolitaireState): SolitaireState | null {
  if (state.won) return null;

  if (state.options.modeId === 'spider') {
    if (state.stock.length === 0 || isDealBlocked(state)) return null;

    const stock = [...state.stock];
    const tableau = state.tableau.map((column) => {
      const card = stock.pop();
      return card ? [...column, faceUp(card)] : column;
    });

    return clearRuns({
      ...state,
      tableau,
      stock,
      score: Math.max(0, state.score + POINTS.spiderMove),
      moves: state.moves + 1,
    });
  }

  if (state.stock.length === 0) {
    if (state.waste.length === 0) return null;

    const penalty = state.options.draw === 1 ? POINTS.recycleDrawOne : 0;
    return {
      ...state,
      stock: [...state.waste].reverse().map(faceDown),
      waste: [],
      wasteFan: 0,
      recycles: state.recycles + 1,
      score: Math.max(0, state.score + penalty),
      moves: state.moves + 1,
    };
  }

  const count = Math.min(state.options.draw, state.stock.length);
  const drawn = state.stock.slice(-count).reverse().map(faceUp);

  return {
    ...state,
    stock: state.stock.slice(0, -count),
    waste: [...state.waste, ...drawn],
    wasteFan: count,
    moves: state.moves + 1,
  };
}

/**
 * Where a double click sends the selected cards: a foundation first
 * (Klondike), then a column that keeps the run going, then any other column.
 */
export function findAutoMove(
  state: SolitaireState,
  selection: SolitaireSelection,
): PileRef | null {
  if (!canPickUp(state, selection.from, selection.cardIndex)) return null;

  const moving = pileCards(state, selection.from).slice(selection.cardIndex);
  const first = moving[0];

  if (state.options.modeId === 'klondike' && moving.length === 1) {
    const index = state.foundations.findIndex((_, i) =>
      canDrop(state, selection, { kind: 'foundation', index: i }),
    );
    if (index >= 0) return { kind: 'foundation', index };
  }

  const columns = state.tableau
    .map((column, index) => ({
      ref: { kind: 'tableau', index } as PileRef,
      top: last(column),
    }))
    .filter(({ ref }) => canDrop(state, selection, ref));

  const sameSuit = columns.find(({ top }) => top?.suit === first.suit);
  if (sameSuit) return sameSuit.ref;

  const filled = columns.find(({ top }) => !!top);
  if (filled) return filled.ref;

  // An empty column only helps when it frees something: not for a run that
  // already fills a column, nor for a card leaving a foundation.
  const wholeColumn =
    selection.from.kind === 'tableau' && selection.cardIndex === 0;
  if (wholeColumn || selection.from.kind === 'foundation') return null;

  return columns[0]?.ref ?? null;
}

/** Klondike is solved once the stock is gone and every card is face up. */
export function canAutoFinish(state: SolitaireState): boolean {
  return (
    state.options.modeId === 'klondike' &&
    !state.won &&
    state.stock.length === 0 &&
    state.waste.length === 0 &&
    state.tableau.every((column) => column.every((card) => card.faceUp))
  );
}

/** Plays the lowest top card that fits a foundation; `null` when none does. */
export function autoFinishStep(state: SolitaireState): SolitaireState | null {
  const options = state.tableau
    .map((column, index) => ({ index, top: last(column) }))
    .filter((item): item is { index: number; top: SolitaireCard } => !!item.top)
    .sort((a, b) => a.top.rank - b.top.rank);

  for (let i = 0; i < options.length; i += 1) {
    const selection: SolitaireSelection = {
      from: { kind: 'tableau', index: options[i].index },
      cardIndex: state.tableau[options[i].index].length - 1,
    };
    const to = findAutoMove(state, selection);
    if (to?.kind === 'foundation') return moveCards(state, selection, to);
  }

  return null;
}

/** Spider deals left in the stock. */
export function dealsLeft(state: SolitaireState): number {
  return Math.ceil(state.stock.length / SPIDER_COLUMNS);
}
