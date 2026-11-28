import { HUMAN_TEAM } from '@app/helpers/truco-seats';
import { TrucoState, TrucoVariantId } from '@app/types/truco';

import { addOutcome, EMPTY_RECORD, MatchRecord } from './record';
import { createGameStats } from './store';

export type TrucoStats = {
  matches: MatchRecord;
  byVariant: Record<TrucoVariantId, MatchRecord>;
  byFormat: { duplas: MatchRecord; manoAMano: MatchRecord };
  hands: {
    played: number;
    won: number;
    lost: number;
    /** Most points taken in a single hand. */
    biggestWin: number;
  };
};

export const trucoStats = createGameStats<TrucoStats>({
  id: 'truco',
  version: 1,
  initial: {
    matches: EMPTY_RECORD,
    byVariant: { paulista: EMPTY_RECORD, mineiro: EMPTY_RECORD },
    byFormat: { duplas: EMPTY_RECORD, manoAMano: EMPTY_RECORD },
    hands: { played: 0, won: 0, lost: 0, biggestWin: 0 },
  },
});

/** Call once per finished hand (`hand-end`, or the `game-over` that closes the last one). */
export function recordTrucoHand(stats: TrucoStats, state: TrucoState) {
  const result = state.handResult;
  if (!result) return stats;

  const won = result.winner === HUMAN_TEAM;
  const lost = result.winner !== null && !won;

  return {
    ...stats,
    hands: {
      played: stats.hands.played + 1,
      won: stats.hands.won + (won ? 1 : 0),
      lost: stats.hands.lost + (lost ? 1 : 0),
      biggestWin: won
        ? Math.max(stats.hands.biggestWin, result.points)
        : stats.hands.biggestWin,
    },
  };
}

/** Call once when the match is over. */
export function recordTrucoMatch(stats: TrucoStats, state: TrucoState) {
  if (state.winner === null) return stats;

  const outcome = state.winner === HUMAN_TEAM ? 'win' : 'loss';
  const format = state.players === 4 ? 'duplas' : 'manoAMano';

  return {
    ...stats,
    matches: addOutcome(stats.matches, outcome),
    byVariant: {
      ...stats.byVariant,
      [state.variantId]: addOutcome(stats.byVariant[state.variantId], outcome),
    },
    byFormat: {
      ...stats.byFormat,
      [format]: addOutcome(stats.byFormat[format], outcome),
    },
  };
}
