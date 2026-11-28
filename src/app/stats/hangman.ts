import { addOutcome, EMPTY_RECORD, MatchRecord } from './record';
import { createGameStats } from './store';

export type HangmanStats = {
  words: MatchRecord;
  /** Wins without a single wrong letter. */
  flawless: number;
};

export const hangmanStats = createGameStats<HangmanStats>({
  id: 'hangman',
  version: 1,
  initial: { words: EMPTY_RECORD, flawless: 0 },
});

/** Call once per finished word. */
export function recordHangmanWord(
  stats: HangmanStats,
  won: boolean,
  wrongGuesses: number,
) {
  return {
    words: addOutcome(stats.words, won ? 'win' : 'loss'),
    flawless: stats.flawless + (won && wrongGuesses === 0 ? 1 : 0),
  };
}
