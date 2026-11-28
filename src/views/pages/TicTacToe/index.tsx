import { Hash, RotateCcw } from 'lucide-react';
import { useState } from 'react';

import { checkWinner, isBoardFull } from '@app/helpers/tictactoe-logic';
import { useGameStats, useRecordOnce } from '@app/hooks/use-game-stats';
import { recordTicTacToeGame, ticTacToeStats } from '@app/stats/tictactoe';
import { BoardState } from '@app/types';
import { Board } from '@views/components/Board';
import { Sidebar } from '@views/components/Sidebar';
import { StatsPanel } from '@views/components/StatsPanel';

export function TicTacToe() {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const winner = checkWinner(board);
  const isDraw = isBoardFull(board);
  const currentPlayer = board.filter(Boolean).length % 2 === 0 ? 'X' : 'O';
  const [gameNumber, setGameNumber] = useState(0);
  const stats = useGameStats(ticTacToeStats);

  useRecordOnce(winner || isDraw ? `${gameNumber}` : null, () =>
    ticTacToeStats.update((prev) => recordTicTacToeGame(prev, winner)),
  );

  function handleClick(index: number) {
    if (board[index] || winner) return;
    setBoard(board.map((square, i) => (index === i ? currentPlayer : square)));
  }

  function getGameStatus() {
    if (winner) return `Player ${winner} wins!`;
    if (isDraw) return 'Its a Draw!';

    return `Player ${currentPlayer}'s turn`;
  }

  function handleRestart() {
    setGameNumber((prev) => prev + 1);
    setBoard(Array(9).fill(null));
  }

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 bg-blue-200 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-blue-100 p-8 rounded-2xl">
          <div className="mb-3 flex items-center justify-center gap-2">
            <Hash className="md:h-8 md:w-8 text-pink" />
            <h1 className="text-md sm:text-4xl text-white font-bold">
              Tic Tac Toe
            </h1>
          </div>

          <div className="mb-6 text-center">
            <p className="text-sm sm:text-xl font-semibold text-gray-100">
              {getGameStatus()}
            </p>
          </div>

          <Board board={board} winner={winner} onClick={handleClick} />

          {(winner || isDraw) && (
            <div className="mt-8 flex justify-center">
              <button
                className="group bg-pink text-white font-semibold py-2 px-4 rounded flex items-center gap-2"
                onClick={handleRestart}
                type="button"
              >
                Play Again
                <RotateCcw className="transition-transform duration-500 ease-in-out group-hover:-rotate-180" />
              </button>
            </div>
          )}

          {stats.played > 0 && (
            <StatsPanel
              className="mt-8 bg-blue-200"
              title="Stats"
              resetLabel="Reset"
              confirmReset="Reset all Tic Tac Toe stats?"
              onReset={ticTacToeStats.reset}
              items={[
                { label: 'Games', value: stats.played },
                { label: 'X wins', value: stats.xWins },
                { label: 'O wins', value: stats.oWins },
                { label: 'Draws', value: stats.draws },
              ]}
            />
          )}
        </div>
      </main>
    </div>
  );
}
