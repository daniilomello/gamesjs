import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import { lazyLoad } from '@app/utils/lazyLoad';
import { Hangman } from '@views/pages/Hangman';
import { TicTacToe } from '@views/pages/TicTacToe';

import { routes } from './routes';

const { MemoryGame } = lazyLoad(() => import('@views/pages/MemoryGame'));
const { Truco } = lazyLoad(() => import('@views/pages/Truco'));
const { Poker } = lazyLoad(() => import('@views/pages/Poker'));
const { Solitaire } = lazyLoad(() => import('@views/pages/Solitaire'));

export function Router() {
  return (
    <Suspense
      fallback={
        <div className="w-10 h-10 rounded-full border-4 border-r-white animate-spin" />
      }
    >
      <Routes>
        <Route path="/" element={<TicTacToe />} />
        <Route path={routes.memory} element={<MemoryGame />} />
        <Route path={routes.hangman} element={<Hangman />} />
        <Route path={routes.truco} element={<Truco />} />
        <Route path={routes.poker} element={<Poker />} />
        <Route path={routes.solitaire} element={<Solitaire />} />
      </Routes>
    </Suspense>
  );
}
