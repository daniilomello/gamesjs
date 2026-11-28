/** Win/loss record shared by every game that has a winner. */

export type Outcome = 'win' | 'loss' | 'draw';

export type MatchRecord = {
  played: number;
  wins: number;
  losses: number;
  draws: number;
  /** Wins in a row up to the last game. */
  streak: number;
  bestStreak: number;
};

export const EMPTY_RECORD: MatchRecord = {
  played: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  bestStreak: 0,
};

export function addOutcome(record: MatchRecord, outcome: Outcome): MatchRecord {
  const streak = outcome === 'win' ? record.streak + 1 : 0;

  return {
    played: record.played + 1,
    wins: record.wins + (outcome === 'win' ? 1 : 0),
    losses: record.losses + (outcome === 'loss' ? 1 : 0),
    draws: record.draws + (outcome === 'draw' ? 1 : 0),
    streak,
    bestStreak: Math.max(record.bestStreak, streak),
  };
}

/** Share of games won, from 0 to 100; `null` before the first game. */
export function winRate(record: MatchRecord): number | null {
  if (record.played === 0) return null;
  return Math.round((record.wins / record.played) * 100);
}

/** Smallest of two values, ignoring an empty (`null`) best. */
export function lowest(best: number | null, value: number): number {
  return best === null ? value : Math.min(best, value);
}
