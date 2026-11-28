import { useEffect, useRef, useSyncExternalStore } from 'react';

import { GameStatsStore } from '@app/stats/store';

/** Current stats of a game; re-renders when they change, in this tab or another. */
export function useGameStats<T>(store: GameStatsStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get);
}

/**
 * Runs `record` once per `key`: pass a key that names the finished hand or
 * match (e.g. `${matchId}:${handNumber}`) and `null` while there is nothing
 * to record. Re-renders and StrictMode double effects never record twice.
 */
export function useRecordOnce(key: string | null, record: () => void) {
  const lastKey = useRef<string | null>(null);
  const recordRef = useRef(record);
  recordRef.current = record;

  useEffect(() => {
    if (key === null || lastKey.current === key) return;

    lastKey.current = key;
    recordRef.current();
  }, [key]);
}
