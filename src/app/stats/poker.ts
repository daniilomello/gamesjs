import { POKER_MODES, rankHand } from '@app/helpers/poker-cards';
import { HUMAN_SEAT } from '@app/helpers/poker-seats';
import { PokerState } from '@app/types/poker';

import { addOutcome, EMPTY_RECORD, lowest, MatchRecord } from './record';
import { createGameStats } from './store';

export type PokerStats = {
  hands: {
    played: number;
    won: number;
    /** Most chips taken in a single hand. */
    biggestPot: number;
    /** Best hand shown at a showdown, as an index of HAND_CATEGORIES. */
    bestHand: number | null;
  };
  /** A win is finishing first. */
  tournament: MatchRecord & { bestPlace: number | null };
  cash: {
    sessions: number;
    /** Chips won minus chips lost over every cash session. */
    balance: number;
    bestSession: number | null;
    worstSession: number | null;
  };
};

export const pokerStats = createGameStats<PokerStats>({
  id: 'poker',
  version: 1,
  initial: {
    hands: { played: 0, won: 0, biggestPot: 0, bestHand: null },
    tournament: { ...EMPTY_RECORD, bestPlace: null },
    cash: { sessions: 0, balance: 0, bestSession: null, worstSession: null },
  },
});

/** Call once when a hand ends (`hand-end`). */
export function recordPokerHand(stats: PokerStats, state: PokerState) {
  const human = state.players[HUMAN_SEAT];
  if (!state.result || human.hand.length === 0) return stats;

  const taken = state.result.pots.reduce(
    (total, pot) =>
      pot.winners.includes(HUMAN_SEAT)
        ? total + Math.floor(pot.amount / pot.winners.length)
        : total,
    0,
  );
  const shown =
    state.result.showdown && !human.folded && state.board.length === 5
      ? rankHand([...human.hand, ...state.board]).category
      : null;

  return {
    ...stats,
    hands: {
      played: stats.hands.played + 1,
      won: stats.hands.won + (taken > 0 ? 1 : 0),
      biggestPot: Math.max(stats.hands.biggestPot, taken),
      bestHand:
        shown === null
          ? stats.hands.bestHand
          : Math.max(stats.hands.bestHand ?? 0, shown),
    },
  };
}

/** Call once when the human leaves the table: game over, or quitting a cash game. */
export function recordPokerGame(stats: PokerStats, state: PokerState) {
  const mode = POKER_MODES[state.modeId];
  const human = state.players[HUMAN_SEAT];

  if (mode.rebuy) {
    const result = human.chips - mode.startingStack;

    return {
      ...stats,
      cash: {
        sessions: stats.cash.sessions + 1,
        balance: stats.cash.balance + result,
        bestSession: Math.max(stats.cash.bestSession ?? result, result),
        worstSession: lowest(stats.cash.worstSession, result),
      },
    };
  }

  if (state.place === null) return stats;

  return {
    ...stats,
    tournament: {
      ...addOutcome(stats.tournament, state.place === 1 ? 'win' : 'loss'),
      bestPlace: lowest(stats.tournament.bestPlace, state.place),
    },
  };
}
