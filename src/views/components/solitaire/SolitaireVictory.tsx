/* eslint-disable jsx-a11y/no-autofocus */
import { motion } from 'motion/react';

import { VARIANT_NAMES, variantId } from '@app/helpers/solitaire-cards';
import { SolitaireRecords } from '@app/stats/solitaire';
import { SolitaireState } from '@app/types/solitaire';
import { formatTime } from '@app/utils/formatTime';

type SolitaireVictoryProps = {
  state: SolitaireState;
  time: number;
  records: SolitaireRecords;
  onRestart: () => void;
  onQuit: () => void;
};

export function SolitaireVictory({
  state,
  time,
  records,
  onRestart,
  onQuit,
}: SolitaireVictoryProps) {
  if (!state.won) return null;

  const items = [
    { label: 'Placar', value: state.score, record: records.score },
    { label: 'Movimentos', value: state.moves, record: records.moves },
    { label: 'Tempo', value: formatTime(time), record: records.time },
  ];
  const anyRecord = items.some((item) => item.record);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.6 }}
      role="dialog"
      aria-modal="true"
      aria-label="Vitória"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center text-blue-200">
        <h2 className="mb-1 text-2xl font-bold">🎉 Mesa limpa!</h2>
        <p className="mb-5 text-sm text-slate-600">
          Você venceu · {VARIANT_NAMES[variantId(state.options)]}
        </p>

        <dl className="mb-5 grid grid-cols-3 gap-2">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center rounded-lg bg-slate-100 px-1 py-2"
            >
              <dt className="text-[11px] uppercase tracking-wide text-slate-500">
                {item.label}
              </dt>
              <dd className="text-xl font-bold tabular-nums">{item.value}</dd>
              {item.record && (
                <span className="mt-0.5 rounded-full bg-pink px-2 text-[10px] font-semibold uppercase text-white">
                  recorde
                </span>
              )}
            </div>
          ))}
        </dl>

        {anyRecord && (
          <p className="mb-5 text-sm font-semibold text-pink">
            Novo recorde pessoal neste modo!
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={onRestart}
            className="rounded-lg bg-pink px-4 py-2 font-medium text-white outline-none hover:bg-pink/80 focus:ring-2 focus:ring-pink focus:ring-offset-2"
            autoFocus
          >
            Jogar de novo
          </button>
          <button
            type="button"
            onClick={onQuit}
            className="rounded-lg bg-blue-100 px-4 py-2 font-medium text-white outline-none hover:opacity-90 focus:ring-2 focus:ring-pink focus:ring-offset-2"
          >
            Trocar modo
          </button>
        </div>
      </div>
    </motion.div>
  );
}
