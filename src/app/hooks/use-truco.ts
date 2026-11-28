import { useEffect, useState } from 'react';

import {
  chooseBotAction,
  chooseBotDecision,
  chooseBotResponse,
} from '@app/helpers/truco-ai';
import {
  callTruco,
  canCallTruco,
  canFold,
  canPlayFaceDown,
  createGame,
  dealHand,
  decideHand,
  finishRound,
  foldHand,
  playCard,
  respondTruco,
  startHand,
  swapHandCard,
} from '@app/helpers/truco-logic';
import { HUMAN_SEAT, HUMAN_TEAM } from '@app/helpers/truco-seats';
import {
  recordTrucoHand,
  recordTrucoMatch,
  trucoStats,
} from '@app/stats/truco';
import {
  TrucoPlayerCount,
  TrucoResponse,
  TrucoState,
  TrucoVariantId,
} from '@app/types/truco';

import { useRecordOnce } from './use-game-stats';

export { HUMAN_SEAT, HUMAN_TEAM };

const DELAYS = {
  botPlay: 900,
  botResponse: 1300,
  roundEnd: 1500,
  handEnd: 2600,
};

/** What the table does on its own after a pause: bot moves and round/hand transitions. */
function getAutomaticStep(
  state: TrucoState,
): { delay: number; run: () => TrucoState } | null {
  switch (state.phase) {
    case 'playing': {
      const seat = state.turn;
      if (seat === HUMAN_SEAT) return null;

      return {
        delay: DELAYS.botPlay,
        run: () => {
          const action = chooseBotAction(state, seat);

          return action.type === 'truco'
            ? callTruco(state, seat)
            : playCard(state, seat, action.cardId);
        },
      };
    }
    case 'response':
      // A bet asked by the human's team is answered by the bots.
      if (state.pending?.team !== HUMAN_TEAM) return null;

      return {
        delay: DELAYS.botResponse,
        run: () => respondTruco(state, chooseBotResponse(state)),
      };
    case 'decision':
      if (state.decisionTeam === HUMAN_TEAM) return null;

      return {
        delay: DELAYS.botResponse,
        run: () => decideHand(state, chooseBotDecision(state)),
      };
    case 'round-end':
      return { delay: DELAYS.roundEnd, run: () => finishRound(state) };
    case 'hand-end':
      return {
        delay: DELAYS.handEnd,
        run: () => startHand(state, dealHand(state.variantId, state.players)),
      };
    default:
      return null;
  }
}

export function useTruco() {
  const [state, setState] = useState<TrucoState | null>(null);
  const [faceDown, setFaceDown] = useState(false);
  const [peekPartner, setPeekPartner] = useState(false);
  const [peekAll, setPeekAll] = useState(false);
  const [swapMode, setSwapMode] = useState(false);
  /** Tells apart matches that reach the same hand number. */
  const [matchNumber, setMatchNumber] = useState(0);

  // Hacks: "P" shows or hides the partner's cards, "O" every card on the
  // table, "S" turns on trading your cards by clicking them.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat)
        return;
      const key = event.key.toLowerCase();
      if (key !== 'p' && key !== 'o' && key !== 's') return;

      const target = event.target as HTMLElement | null;
      if (
        target?.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }

      if (key === 'p') setPeekPartner((prev) => !prev);
      else if (key === 'o') setPeekAll((prev) => !prev);
      else setSwapMode((prev) => !prev);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!state) return undefined;

    const step = getAutomaticStep(state);
    if (!step) return undefined;

    const timer = setTimeout(() => setState(step.run()), step.delay);
    return () => clearTimeout(timer);
  }, [state]);

  const handOver = state?.phase === 'hand-end' || state?.phase === 'game-over';

  useRecordOnce(
    state && handOver ? `${matchNumber}:${state.handNumber}` : null,
    () =>
      state &&
      trucoStats.update((stats) => {
        const next = recordTrucoHand(stats, state);
        return state.phase === 'game-over'
          ? recordTrucoMatch(next, state)
          : next;
      }),
  );

  function startGame(variantId: TrucoVariantId, players: TrucoPlayerCount) {
    setMatchNumber((prev) => prev + 1);
    setFaceDown(false);
    setState(createGame(variantId, players, dealHand(variantId, players)));
  }

  function restartGame() {
    if (state) startGame(state.variantId, state.players);
  }

  function quitGame() {
    setState(null);
  }

  function onPlayCard(cardId: string) {
    if (!state) return;

    setState(playCard(state, HUMAN_SEAT, cardId, faceDown));
    setFaceDown(false);
  }

  function onSwapCard(cardId: string) {
    if (state) setState(swapHandCard(state, HUMAN_SEAT, cardId));
  }

  function onCallTruco() {
    if (state) setState(callTruco(state, HUMAN_SEAT));
  }

  function onFold() {
    if (state) setState(foldHand(state, HUMAN_SEAT));
  }

  function onRespond(response: TrucoResponse) {
    if (state) setState(respondTruco(state, response, HUMAN_SEAT));
  }

  function onDecide(play: boolean) {
    if (state) setState(decideHand(state, play));
  }

  const isHumanTurn = state?.phase === 'playing' && state.turn === HUMAN_SEAT;

  return {
    state,
    faceDown: faceDown && !!state && isHumanTurn && canPlayFaceDown(state),
    peekPartner: peekPartner && state?.players === 4,
    peekAll,
    canSwap: swapMode && !!state && !handOver,
    isHumanTurn,
    canCallTruco: !!state && canCallTruco(state, HUMAN_SEAT),
    canFold: !!state && canFold(state, HUMAN_SEAT),
    canPlayFaceDown: !!state && isHumanTurn && canPlayFaceDown(state),
    startGame,
    restartGame,
    quitGame,
    onPlayCard,
    onSwapCard,
    onCallTruco,
    onFold,
    onRespond,
    onDecide,
    onToggleFaceDown: () => setFaceDown((prev) => !prev),
  };
}
