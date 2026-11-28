import { ArrowLeft, Diamond, RefreshCw, Undo2, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';

import { ANIMATIONS } from '@app/constants';
import { optionsLabel, SOLITAIRE_MODES } from '@app/helpers/solitaire-cards';
import { useSolitaire } from '@app/hooks/use-solitaire';
import { formatTime } from '@app/utils/formatTime';
import { Sidebar } from '@views/components/Sidebar';
import { SolitaireBoard } from '@views/components/solitaire/SolitaireBoard';
import { SolitaireSetup } from '@views/components/solitaire/SolitaireSetup';
import { SolitaireStats } from '@views/components/solitaire/SolitaireStats';
import { SolitaireVictory } from '@views/components/solitaire/SolitaireVictory';

const actionButton =
  'flex items-center gap-1.5 rounded-lg bg-blue-100 px-3 py-2 text-sm font-medium text-white transition-colors hover:text-pink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-white';

export function Solitaire() {
  const {
    state,
    selection,
    peekAll,
    time,
    notice,
    records,
    canUndo,
    canFinish,
    isTarget,
    startGame,
    restartGame,
    quitGame,
    undo,
    onStockClick,
    onPileClick,
    onAutoFinish,
  } = useSolitaire();

  const mode = state ? SOLITAIRE_MODES[state.options.modeId] : null;

  return (
    <div className="flex">
      <Sidebar />

      <main className="flex min-h-screen flex-1 items-start justify-center bg-blue-200 px-2 py-4 xs:px-3 sm:px-4 sm:pb-10 sm:pt-14">
        <div className="w-full max-w-4xl">
          <motion.div
            {...ANIMATIONS.fadeInDown}
            className="mb-4 flex items-center justify-center gap-2"
          >
            <Diamond className="text-pink md:h-8 md:w-8" />
            <h1 className="text-md font-bold text-white sm:text-4xl">
              Paciência
            </h1>
          </motion.div>

          {!state || !mode ? (
            <>
              <SolitaireSetup onStart={startGame} />
              <SolitaireStats />
            </>
          ) : (
            <div className="mx-auto flex w-full flex-col items-center gap-3">
              <div className="flex w-full max-w-3xl items-center justify-between gap-2">
                <span className="text-sm text-gray-100">
                  <b className="text-white">{mode.name}</b> ·{' '}
                  {optionsLabel(state.options)}
                </span>
                <div className="flex shrink-0 gap-3">
                  <button
                    type="button"
                    onClick={restartGame}
                    className="flex items-center gap-1 whitespace-nowrap text-sm text-white hover:text-pink"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Nova partida
                  </button>
                  <button
                    type="button"
                    onClick={quitGame}
                    className="flex items-center gap-1 whitespace-nowrap text-sm text-white hover:text-pink"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Trocar modo
                  </button>
                </div>
              </div>

              <dl className="grid w-full max-w-3xl grid-cols-3 rounded-xl bg-blue-100 px-2 py-3 sm:px-4">
                {[
                  { label: 'Placar', value: state.score },
                  { label: 'Movimentos', value: state.moves },
                  { label: 'Tempo', value: formatTime(time) },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center">
                    <dt className="text-xs uppercase tracking-wide text-gray-100">
                      {item.label}
                    </dt>
                    <dd className="text-xl font-bold tabular-nums text-white sm:text-3xl">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <SolitaireBoard
                state={state}
                selection={selection}
                peekAll={peekAll}
                isTarget={isTarget}
                onPileClick={onPileClick}
                onStockClick={onStockClick}
              />

              <div className="flex min-h-[2.5rem] w-full max-w-3xl flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={undo}
                  disabled={!canUndo}
                  title="Desfazer (Ctrl+Z)"
                  className={actionButton}
                >
                  <Undo2 className="h-4 w-4" />
                  Desfazer
                </button>
                {canFinish && (
                  <button
                    type="button"
                    onClick={onAutoFinish}
                    className={`${actionButton} bg-pink hover:text-white hover:opacity-90`}
                  >
                    <Wand2 className="h-4 w-4" />
                    Completar
                  </button>
                )}
                {notice && (
                  <span
                    role="status"
                    className="w-full text-center text-sm text-amber-300"
                  >
                    {notice}
                  </span>
                )}
              </div>

              <details className="w-full max-w-3xl rounded-xl bg-blue-100 px-4 py-3 text-sm text-gray-100">
                <summary className="cursor-pointer font-semibold text-white">
                  Regras · {mode.name}
                </summary>
                <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">
                  {mode.rules.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                  <li>
                    Para jogar, clique numa carta (ou sequência) e depois no
                    destino. Dois cliques rápidos na mesma carta a mandam
                    sozinha para
                    {state.options.modeId === 'klondike'
                      ? ' a fundação ou, se não couber, para a melhor coluna.'
                      : ' a melhor coluna.'}
                  </li>
                  <li>
                    Desfazer volta uma jogada por vez (também com Ctrl+Z) e
                    conta como movimento. O tempo começa no primeiro movimento.
                  </li>
                </ul>
              </details>

              <SolitaireVictory
                state={state}
                time={time}
                records={records}
                onRestart={restartGame}
                onQuit={quitGame}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
