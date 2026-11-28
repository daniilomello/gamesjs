# Project Template

This is a repository to use as template for my projects.

What is the setup in this repo:

- Git Flow
- Github Project Management
- Issues and Pull Requests templates
- Conventional Commit pattern


## Saved stats

Each game keeps its stats in localStorage under `gamesjs:stats:<id>`, stored as
`{ version, updatedAt, data }`. The code lives in `src/app/stats/`:

- `store.ts`: `createGameStats({ id, version, initial })` returns a store with
  `get`, `update`, `reset` and `subscribe`. Saved data missing a newer field gets
  the default, so adding fields needs no migration. Bump `version` and pass
  `migrate` only when a field changes meaning or type.
- `record.ts`: the shared win/loss record (`MatchRecord`, `addOutcome`, `winRate`).
- One file per game (`poker.ts`, `truco.ts`, …) with its stats type, its store and
  pure `record*` functions that take the stats and return the updated stats.
- `index.ts`: `GAME_STATS`, the list of every game's store.

To add stats to a new game:

1. Create `src/app/stats/<game>.ts` with the type, `createGameStats` and the
   `record*` functions, then add the store to `GAME_STATS`.
2. In the game's hook, call `useRecordOnce(key, record)` from
   `@app/hooks/use-game-stats`, where `key` names the finished match (e.g.
   `${matchNumber}:${handNumber}`) and is `null` while there is nothing to record.
3. Show the numbers with `useGameStats(store)` and the shared `StatsPanel`.
