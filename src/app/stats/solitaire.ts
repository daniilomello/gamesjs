import { SolitaireVariantId } from '@app/types/solitaire';

import { addOutcome, EMPTY_RECORD, lowest, MatchRecord } from './record';
import { createGameStats } from './store';

export type SolitaireVariantStats = MatchRecord & {
  bestScore: number | null;
  /** Fastest win, in seconds. */
  bestTime: number | null;
  /** Win with the fewest moves. */
  bestMoves: number | null;
};

export type SolitaireStats = {
  /** A loss is a game abandoned after at least one move. */
  games: MatchRecord;
  byVariant: Record<SolitaireVariantId, SolitaireVariantStats>;
};

const EMPTY_VARIANT: SolitaireVariantStats = {
  ...EMPTY_RECORD,
  bestScore: null,
  bestTime: null,
  bestMoves: null,
};

export const solitaireStats = createGameStats<SolitaireStats>({
  id: 'solitaire',
  version: 1,
  initial: {
    games: EMPTY_RECORD,
    byVariant: {
      'klondike-1': EMPTY_VARIANT,
      'klondike-3': EMPTY_VARIANT,
      'spider-1': EMPTY_VARIANT,
      'spider-2': EMPTY_VARIANT,
      'spider-4': EMPTY_VARIANT,
    },
  },
});

export type SolitaireResult = {
  won: boolean;
  score: number;
  moves: number;
  /** Seconds played. */
  time: number;
};

/** Records that beat the saved best of the variant. */
export type SolitaireRecords = {
  score: boolean;
  time: boolean;
  moves: boolean;
};

export function newRecords(
  stats: SolitaireStats,
  variant: SolitaireVariantId,
  result: SolitaireResult,
): SolitaireRecords {
  const best = stats.byVariant[variant];
  const beats = (saved: number | null, value: number, higher = false) =>
    saved === null || (higher ? value > saved : value < saved);

  return {
    score: result.won && beats(best.bestScore, result.score, true),
    time: result.won && beats(best.bestTime, result.time),
    moves: result.won && beats(best.bestMoves, result.moves),
  };
}

/** Call once per game: when it is won, or abandoned after the first move. */
export function recordSolitaireGame(
  stats: SolitaireStats,
  variant: SolitaireVariantId,
  result: SolitaireResult,
): SolitaireStats {
  const outcome = result.won ? 'win' : 'loss';
  const level = stats.byVariant[variant];

  return {
    games: addOutcome(stats.games, outcome),
    byVariant: {
      ...stats.byVariant,
      [variant]: {
        ...addOutcome(level, outcome),
        bestScore: result.won
          ? Math.max(level.bestScore ?? result.score, result.score)
          : level.bestScore,
        bestTime: result.won
          ? lowest(level.bestTime, result.time)
          : level.bestTime,
        bestMoves: result.won
          ? lowest(level.bestMoves, result.moves)
          : level.bestMoves,
      },
    },
  };
}
