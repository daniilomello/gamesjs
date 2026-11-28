import { Player } from '@app/types';

import { createGameStats } from './store';

/** Two people share the board, so it counts wins per mark instead of per player. */
export type TicTacToeStats = {
  played: number;
  xWins: number;
  oWins: number;
  draws: number;
};

export const ticTacToeStats = createGameStats<TicTacToeStats>({
  id: 'tictactoe',
  version: 1,
  initial: { played: 0, xWins: 0, oWins: 0, draws: 0 },
});

/** Call once per finished board; `winner` is `null` for a draw. */
export function recordTicTacToeGame(
  stats: TicTacToeStats,
  winner: Player | null,
) {
  return {
    played: stats.played + 1,
    xWins: stats.xWins + (winner === 'X' ? 1 : 0),
    oWins: stats.oWins + (winner === 'O' ? 1 : 0),
    draws: stats.draws + (winner === null ? 1 : 0),
  };
}
