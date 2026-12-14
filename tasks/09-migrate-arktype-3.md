# Task 09 — ArkType 3 — DEFERRED (do not run in this overhaul)

**Status:** **SKIP** — out of scope until `@arkenv/core` and `@arkenv/vite-plugin` peer `arktype` 3.x.

## Policy

This template uses ArkEnv for env validation on client and server. While ArkEnv requires **arktype ^2**, do **not** upgrade ArkType to 3. Stay on **latest 2.x** (Task 08).

Do not use `bun add arktype@latest`, npm overrides, or `--force` to install ArkType 3 alongside ArkEnv.

## When to revisit

1. Check npm peers on `@arkenv/core` and `@arkenv/vite-plugin` for `arktype` 3.
2. Read https://arkenv.js.org/release-notes or migration guides for an explicit ArkType 3 announcement.
3. Only then run a separate mini-plan:
   - https://arktype.io/docs/upgrading
   - Update `server/src/lib/validateData.ts` and all schemas
   - Re-validate env boot errors with ArkEnv

## Reference (future work)

- `validateData.ts` today: `instanceof type.errors`, `result.summary`
- ArkType 3 changes error shape (`out.issues`, `error.message` vs `problem`, etc.)

## Success criteria

N/A for current overhaul — this file is a placeholder and watchlist only.