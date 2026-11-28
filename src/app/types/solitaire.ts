export type SolitaireSuit = 'espadas' | 'copas' | 'paus' | 'ouros';

/** 1 to 13, where 1 is the ace, 11 J, 12 Q and 13 the king. */
export type SolitaireRank = number;

export type SolitaireCard = {
  id: string;
  rank: SolitaireRank;
  suit: SolitaireSuit;
  faceUp: boolean;
};

export type SolitaireModeId = 'klondike' | 'spider';

/** Cards turned from the stock at a time in Klondike. */
export type KlondikeDraw = 1 | 3;

/** Suits in the two Spider decks. */
export type SpiderSuitCount = 1 | 2 | 4;

export type SolitaireOptions =
  | { modeId: 'klondike'; draw: KlondikeDraw }
  | { modeId: 'spider'; suits: SpiderSuitCount };

/** One entry per mode and option, used to keep stats apart. */
export type SolitaireVariantId =
  | 'klondike-1'
  | 'klondike-3'
  | 'spider-1'
  | 'spider-2'
  | 'spider-4';

export type SolitaireMode = {
  id: SolitaireModeId;
  name: string;
  tagline: string;
  rules: string[];
};

export type PileRef =
  | { kind: 'tableau'; index: number }
  | { kind: 'foundation'; index: number }
  | { kind: 'waste' };

/** Cards picked up: from `cardIndex` to the top of the pile. */
export type SolitaireSelection = {
  from: PileRef;
  cardIndex: number;
};

export type SolitaireState = {
  options: SolitaireOptions;
  /** Columns; the last card of each is the one on top. */
  tableau: SolitaireCard[][];
  /** Face-down stock; the last card is the next one dealt. */
  stock: SolitaireCard[];
  /** Klondike discard pile; the last card is the playable one. */
  waste: SolitaireCard[];
  /** Waste cards fanned out on the table (up to 3 when turning three). */
  wasteFan: number;
  /**
   * Klondike: the 4 piles built up from ace to king.
   * Spider: one pile per completed run, in the order they were made.
   */
  foundations: SolitaireCard[][];
  score: number;
  moves: number;
  /** Times the waste went back into the stock (Klondike). */
  recycles: number;
  won: boolean;
};
