import { hangmanStats } from './hangman';
import { memoryStats } from './memory';
import { pokerStats } from './poker';
import { solitaireStats } from './solitaire';
import { ticTacToeStats } from './tictactoe';
import { trucoStats } from './truco';

/**
 * Every game with saved stats. A new game adds its store here so a future
 * profile page (or a "reset everything" button) finds it.
 */
export const GAME_STATS = {
  tictactoe: ticTacToeStats,
  memory: memoryStats,
  hangman: hangmanStats,
  truco: trucoStats,
  poker: pokerStats,
  solitaire: solitaireStats,
};

export function resetAllStats() {
  Object.values(GAME_STATS).forEach((store) => store.reset());
}
