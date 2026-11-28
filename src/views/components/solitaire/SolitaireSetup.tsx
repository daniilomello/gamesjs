import { Play } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

import { ANIMATIONS } from '@app/constants';
import { SOLITAIRE_MODE_LIST } from '@app/helpers/solitaire-cards';
import {
  KlondikeDraw,
  SolitaireModeId,
  SolitaireOptions,
  SpiderSuitCount,
} from '@app/types/solitaire';
import { cn } from '@app/utils';

type SolitaireSetupProps = {
  onStart: (options: SolitaireOptions) => void;
};

type Choice<T> = { value: T; title: string; detail: string };

const DRAW_CHOICES: Choice<KlondikeDraw>[] = [
  { value: 1, title: '1 carta', detail: 'vira uma por vez' },
  { value: 3, title: '3 cartas', detail: 'vira três, mais difícil' },
];

const SUIT_CHOICES: Choice<SpiderSuitCount>[] = [
  { value: 1, title: '1 naipe', detail: 'só espadas, fácil' },
  { value: 2, title: '2 naipes', detail: 'espadas e copas' },
  { value: 4, title: '4 naipes', detail: 'todos, bem difícil' },
];

function ChoiceGrid<T extends number>({
  choices,
  value,
  onChange,
}: {
  choices: Choice<T>[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      className={cn(
        'grid gap-2 sm:gap-3',
        choices.length === 3 ? 'grid-cols-3' : 'grid-cols-2',
      )}
    >
      {choices.map((choice) => {
        const selected = choice.value === value;

        return (
          <button
            key={choice.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(choice.value)}
            className={cn(
              'flex flex-col items-center gap-1 rounded-xl border-2 bg-blue-100 px-2 py-3 transition-colors',
              selected
                ? 'border-pink'
                : 'border-transparent hover:border-gray-200',
            )}
          >
            <span className="text-lg font-bold text-white sm:text-xl">
              {choice.title}
            </span>
            <span className="text-center text-[11px] leading-tight text-gray-100 sm:text-xs">
              {choice.detail}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SolitaireSetup({ onStart }: SolitaireSetupProps) {
  const [modeId, setModeId] = useState<SolitaireModeId>('klondike');
  const [draw, setDraw] = useState<KlondikeDraw>(1);
  const [suits, setSuits] = useState<SpiderSuitCount>(1);

  function handleStart() {
    onStart(modeId === 'klondike' ? { modeId, draw } : { modeId, suits });
  }

  return (
    <motion.div
      {...ANIMATIONS.fadeInUp}
      className="mx-auto flex w-full max-w-3xl flex-col gap-8"
    >
      <section>
        <h2 className="mb-3 text-lg font-bold text-white">Modo</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {SOLITAIRE_MODE_LIST.map((mode) => {
            const selected = mode.id === modeId;

            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setModeId(mode.id)}
                className={cn(
                  'flex flex-col gap-2 rounded-xl border-2 bg-blue-100 p-4 text-left transition-colors',
                  selected
                    ? 'border-pink'
                    : 'border-transparent hover:border-gray-200',
                )}
              >
                <span className="text-lg font-bold text-white">
                  {mode.name}
                </span>
                <span className="text-sm text-gray-100">{mode.tagline}</span>
                <span className="mt-auto pt-2 text-xs text-gray-100">
                  {mode.id === 'klondike' ? (
                    <>
                      <b className="text-white">52</b> cartas ·{' '}
                      <b className="text-white">7</b> colunas
                    </>
                  ) : (
                    <>
                      <b className="text-white">104</b> cartas ·{' '}
                      <b className="text-white">10</b> colunas
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        {modeId === 'klondike' ? (
          <>
            <h2 className="mb-3 text-lg font-bold text-white">
              Cartas por vez no monte
            </h2>
            <ChoiceGrid
              choices={DRAW_CHOICES}
              value={draw}
              onChange={setDraw}
            />
          </>
        ) : (
          <>
            <h2 className="mb-3 text-lg font-bold text-white">Naipes</h2>
            <ChoiceGrid
              choices={SUIT_CHOICES}
              value={suits}
              onChange={setSuits}
            />
          </>
        )}
      </section>

      <button
        type="button"
        onClick={handleStart}
        className="flex items-center justify-center gap-2 self-center rounded-lg bg-pink px-8 py-3 font-semibold text-white transition-opacity hover:opacity-90"
      >
        <Play className="h-5 w-5" />
        Distribuir as cartas
      </button>
    </motion.div>
  );
}
