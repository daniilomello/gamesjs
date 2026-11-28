import { PersonStanding } from 'lucide-react';
import { motion } from 'motion/react';

import { ANIMATIONS } from '@app/constants';
import { useGameStats } from '@app/hooks/use-game-stats';
import { useHangman } from '@app/hooks/use-hangman';
import { hangmanStats } from '@app/stats/hangman';
import { winRate } from '@app/stats/record';
import { GameModalHangman } from '@views/components/GameModalHangman';
import { HangmanFigure } from '@views/components/HangmanFigure';
import { Keyboard } from '@views/components/Keyboard';
import { Sidebar } from '@views/components/Sidebar';
import { StatsPanel } from '@views/components/StatsPanel';
import { WordDisplay } from '@views/components/WordDisplay';

export function Hangman() {
  const {
    word,
    tip,
    remainingGuesses,
    onGuessLetter,
    guessedLetters,
    gameStatus,
    selectWord,
  } = useHangman();
  const { words, flawless } = useGameStats(hangmanStats);
  const rate = winRate(words);

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 bg-blue-200 min-h-screen flex items-center justify-center p-4">
        <div className="w-full p-8 rounded-2xl">
          <motion.div
            {...ANIMATIONS.fadeInDown}
            className="mb-7 flex items-center justify-center gap-2"
          >
            <PersonStanding className="md:h-8 md:w-8 text-pink" />
            <h1 className="text-md sm:text-4xl text-white font-bold">
              Hangman
            </h1>
          </motion.div>

          <div className="flex flex-col items-center justify-center gap-6">
            <HangmanFigure remainingGuesses={remainingGuesses} />

            <div className="text-gray-100 text-center flex flex-col gap-2">
              <p className="text-xl">
                Remaining guesses:{' '}
                <span className="font-bold">{remainingGuesses}</span>
              </p>

              <p className="text-lg">Tip: {tip}</p>
            </div>

            <WordDisplay word={word} guessedLetters={guessedLetters} />

            <Keyboard
              guessedLetters={guessedLetters}
              onGuessLetter={onGuessLetter}
            />

            {words.played > 0 && (
              <StatsPanel
                className="max-w-xl"
                title="Stats"
                resetLabel="Reset"
                confirmReset="Reset all Hangman stats?"
                onReset={hangmanStats.reset}
                items={[
                  { label: 'Words', value: words.played },
                  { label: 'Guessed', value: words.wins },
                  {
                    label: 'Win rate',
                    value: rate === null ? '—' : `${rate}%`,
                  },
                  { label: 'Streak', value: words.streak },
                  { label: 'Best streak', value: words.bestStreak },
                  { label: 'Flawless', value: flawless },
                ]}
              />
            )}

            <GameModalHangman
              gameStatus={gameStatus}
              word={word}
              onNewWord={selectWord}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
