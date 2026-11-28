import { useEffect, useRef, useState } from 'react';

import { variantId } from '@app/helpers/solitaire-cards';
import {
  autoFinishStep,
  canAutoFinish,
  canDrop,
  canPickUp,
  createGame,
  drawStock,
  findAutoMove,
  isDealBlocked,
  isSameSelection,
  moveCards,
} from '@app/helpers/solitaire-logic';
import {
  newRecords,
  recordSolitaireGame,
  SolitaireRecords,
  solitaireStats,
} from '@app/stats/solitaire';
import {
  PileRef,
  SolitaireOptions,
  SolitaireSelection,
  SolitaireState,
} from '@app/types/solitaire';

import { useRecordOnce } from './use-game-stats';

/** Undo steps kept per game. */
const HISTORY_LIMIT = 300;
/** Two clicks on the same card within this many ms count as a double click. */
const DOUBLE_CLICK_MS = 400;
const AUTO_FINISH_MS = 90;
const NOTICE_MS = 2600;

const NO_RECORDS: SolitaireRecords = {
  score: false,
  time: false,
  moves: false,
};

function elapsedSeconds(startedAt: number | null, until: number): number {
  return startedAt === null ? 0 : Math.floor((until - startedAt) / 1000);
}

export function useSolitaire() {
  const [state, setState] = useState<SolitaireState | null>(null);
  const [history, setHistory] = useState<SolitaireState[]>([]);
  const [selection, setSelection] = useState<SolitaireSelection | null>(null);
  const [peekAll, setPeekAll] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [records, setRecords] = useState<SolitaireRecords>(NO_RECORDS);
  /** Tells apart games, so each one is recorded once. */
  const [gameNumber, setGameNumber] = useState(0);
  /** The clock starts on the first move and stops on the win. */
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const selectedAt = useRef(0);

  const running = !!state && !state.won && startedAt !== null;
  const time = elapsedSeconds(startedAt, endedAt ?? now);

  useEffect(() => {
    if (!running) return undefined;

    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  // A game left halfway (new game, other mode, other page) counts as a loss.
  const latest = useRef({ state, time, gameNumber });
  latest.current = { state, time, gameNumber };
  /** Last game recorded as abandoned, so no game counts twice. */
  const abandoned = useRef<number | null>(null);

  function recordAbandoned() {
    const { current } = latest;
    if (!current.state || current.state.won || current.state.moves === 0) {
      return;
    }
    if (abandoned.current === current.gameNumber) return;
    abandoned.current = current.gameNumber;

    const game = current.state;
    solitaireStats.update((stats) =>
      recordSolitaireGame(stats, variantId(game.options), {
        won: false,
        score: game.score,
        moves: game.moves,
        time: current.time,
      }),
    );
  }

  const recordAbandonedRef = useRef(recordAbandoned);
  recordAbandonedRef.current = recordAbandoned;
  useEffect(() => () => recordAbandonedRef.current(), []);

  useRecordOnce(state?.won ? `${gameNumber}` : null, () => {
    if (!state) return;

    const variant = variantId(state.options);
    const result = {
      won: true,
      score: state.score,
      moves: state.moves,
      time,
    };
    setRecords(newRecords(solitaireStats.get(), variant, result));
    solitaireStats.update((stats) =>
      recordSolitaireGame(stats, variant, result),
    );
  });

  function commit(next: SolitaireState) {
    if (!state) return;

    setHistory((prev) => [...prev.slice(-(HISTORY_LIMIT - 1)), state]);
    setState(next);
    setSelection(null);
    setNotice(null);
    if (startedAt === null) setStartedAt(Date.now());
    if (next.won) setEndedAt(Date.now());
  }

  // Plays the remaining cards to the foundations, one at a time.
  useEffect(() => {
    if (!finishing || !state) return undefined;

    const next = autoFinishStep(state);
    if (!next) {
      setFinishing(false);
      return undefined;
    }

    const timer = setTimeout(() => commit(next), AUTO_FINISH_MS);
    return () => clearTimeout(timer);
    // `commit` only reads `state` and the clock, which this effect tracks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishing, state]);

  function startGame(options: SolitaireOptions) {
    recordAbandoned();
    setGameNumber((prev) => prev + 1);
    setState(createGame(options));
    setHistory([]);
    setSelection(null);
    setFinishing(false);
    setNotice(null);
    setRecords(NO_RECORDS);
    setStartedAt(null);
    setEndedAt(null);
  }

  function restartGame() {
    if (state) startGame(state.options);
  }

  function quitGame() {
    recordAbandoned();
    setState(null);
    setHistory([]);
    setSelection(null);
    setFinishing(false);
    setStartedAt(null);
    setEndedAt(null);
  }

  function undo() {
    if (!state || state.won || finishing || history.length === 0) return;

    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    // Undoing counts as a move, so it can't be used to shave the move count.
    setState({ ...previous, moves: state.moves + 1 });
    setSelection(null);
    setNotice(null);
  }

  function onStockClick() {
    if (!state || finishing) return;

    if (isDealBlocked(state)) {
      setNotice('Preencha as colunas vazias antes de distribuir.');
      return;
    }

    const next = drawStock(state);
    if (next) commit(next);
  }

  function autoMove(from: SolitaireSelection): boolean {
    if (!state) return false;

    const to = findAutoMove(state, from);
    const next = to && moveCards(state, from, to);
    if (next) commit(next);
    else setSelection(null);

    return !!next;
  }

  /** A click on a pile: `cardIndex` is the card clicked, `null` for an empty pile. */
  function onPileClick(ref: PileRef, cardIndex: number | null) {
    if (!state || state.won || finishing) return;

    const clicked = cardIndex === null ? null : { from: ref, cardIndex };
    const quick = Date.now() - selectedAt.current < DOUBLE_CLICK_MS;

    if (isSameSelection(selection, clicked)) {
      if (quick && clicked) autoMove(clicked);
      else setSelection(null);
      return;
    }

    if (selection) {
      const next = moveCards(state, selection, ref);
      if (next) {
        commit(next);
        return;
      }
    }

    if (clicked && canPickUp(state, ref, clicked.cardIndex)) {
      setSelection(clicked);
      selectedAt.current = Date.now();
    } else {
      setSelection(null);
    }
  }

  // Hacks: "O" turns every face-down card up. Ctrl/Cmd+Z undoes.
  const undoRef = useRef(undo);
  undoRef.current = undo;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.repeat) return;

      const target = event.target as HTMLElement | null;
      if (
        target?.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undoRef.current();
        return;
      }
      if (event.ctrlKey || event.metaKey) return;

      if (key === 'o') setPeekAll((prev) => !prev);
      if (key === 'escape') setSelection(null);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function isTarget(ref: PileRef): boolean {
    return !!state && !!selection && canDrop(state, selection, ref);
  }

  return {
    state,
    selection,
    peekAll,
    time,
    notice,
    records,
    finishing,
    canUndo: !!state && !state.won && !finishing && history.length > 0,
    canFinish: !!state && !finishing && canAutoFinish(state),
    isTarget,
    startGame,
    restartGame,
    quitGame,
    undo,
    onStockClick,
    onPileClick,
    onAutoFinish: () => setFinishing(true),
  };
}
