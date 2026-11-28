import { Difficulty } from '@app/types';

import { lowest } from './record';
import { createGameStats } from './store';

export type MemoryLevelStats = {
  completed: number;
  bestMoves: number | null;
  /** Fastest game, in seconds. */
  bestTime: number | null;
};

export type MemoryStats = Record<Difficulty, MemoryLevelStats>;

const EMPTY_LEVEL: MemoryLevelStats = {
  completed: 0,
  bestMoves: null,
  bestTime: null,
};

export const memoryStats = createGameStats<MemoryStats>({
  id: 'memory',
  version: 1,
  initial: { easy: EMPTY_LEVEL, medium: EMPTY_LEVEL, hard: EMPTY_LEVEL },
});

/** Call once when every pair is found. */
export function recordMemoryGame(
  stats: MemoryStats,
  difficulty: Difficulty,
  moves: number,
  time: number,
) {
  const level = stats[difficulty];

  return {
    ...stats,
    [difficulty]: {
      completed: level.completed + 1,
      bestMoves: lowest(level.bestMoves, moves),
      bestTime: lowest(level.bestTime, time),
    },
  };
}
