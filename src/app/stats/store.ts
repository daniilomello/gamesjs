/**
 * Game stats saved in localStorage, one entry per game.
 *
 * Every game describes its stats once with `createGameStats` and gets a store
 * to read, update and reset them. What lands in localStorage looks like:
 *
 *   gamesjs:stats:<id> → { "version": 1, "updatedAt": "<ISO date>", "data": { ... } }
 *
 * Adding a field to `initial` needs no migration: saved stats that miss it get
 * the default. Bump `version` (and handle it in `migrate`) only when an existing
 * field changes meaning or type.
 */

const KEY_PREFIX = 'gamesjs:stats:';

type SavedStats = {
  version: number;
  updatedAt: string;
  data: unknown;
};

export type GameStatsConfig<T> = {
  /** Names the localStorage entry, so never rename it once released. */
  id: string;
  version: number;
  initial: T;
  /** Turns stats saved by an older version into the current shape; `null` drops them. */
  migrate?: (data: unknown, fromVersion: number) => T | null;
};

export type GameStatsStore<T> = {
  id: string;
  key: string;
  get: () => T;
  /** When the stats were last changed, `null` if never. */
  updatedAt: () => string | null;
  update: (recipe: (stats: T) => T) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Keeps the saved values that still fit the current shape and fills the rest with defaults. */
function withDefaults<T>(defaults: T, saved: unknown): T {
  if (saved === undefined) return defaults;

  if (isPlainObject(defaults)) {
    if (!isPlainObject(saved)) return defaults;

    const merged: Record<string, unknown> = { ...saved };
    Object.keys(defaults).forEach((field) => {
      merged[field] = withDefaults(defaults[field], saved[field]);
    });
    return merged as T;
  }

  // Fields that start empty (`null`) take whatever was saved, and vice versa.
  if (defaults === null || saved === null) return saved as T;
  if (Array.isArray(defaults))
    return (Array.isArray(saved) ? saved : defaults) as T;

  return (typeof saved === typeof defaults ? saved : defaults) as T;
}

function readStorage(key: string): SavedStats | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed) || typeof parsed.version !== 'number') {
      return null;
    }

    return {
      version: parsed.version,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      data: parsed.data,
    };
  } catch {
    // Private mode, blocked storage or a corrupted entry: start from zero.
    return null;
  }
}

function writeStorage(key: string, value: SavedStats | null) {
  try {
    if (value) window.localStorage.setItem(key, JSON.stringify(value));
    else window.localStorage.removeItem(key);
  } catch {
    // Storage full or blocked: the stats live on in memory for this visit.
  }
}

export function createGameStats<T>({
  id,
  version,
  initial,
  migrate,
}: GameStatsConfig<T>): GameStatsStore<T> {
  const key = `${KEY_PREFIX}${id}`;
  const listeners = new Set<() => void>();

  function load(): { stats: T; updatedAt: string | null } {
    const saved = readStorage(key);
    if (!saved) return { stats: initial, updatedAt: null };

    let { data } = saved;
    if (saved.version !== version) {
      data = migrate ? migrate(data, saved.version) : null;
      if (data === null) return { stats: initial, updatedAt: null };
    }

    return {
      stats: withDefaults(initial, data),
      updatedAt: saved.updatedAt || null,
    };
  }

  let current = load();

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    // Another tab saved (or cleared) the stats.
    if (event.key !== key && event.key !== null) return;
    current = load();
    emit();
  }

  return {
    id,
    key,
    get: () => current.stats,
    updatedAt: () => current.updatedAt,
    update(recipe) {
      const stats = recipe(current.stats);
      const updatedAt = new Date().toISOString();

      current = { stats, updatedAt };
      writeStorage(key, { version, updatedAt, data: stats });
      emit();
    },
    reset() {
      current = { stats: initial, updatedAt: null };
      writeStorage(key, null);
      emit();
    },
    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener('storage', onStorage);
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener('storage', onStorage);
        }
      };
    },
  };
}
