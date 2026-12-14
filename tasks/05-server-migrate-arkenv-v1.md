# Task 05 — Server: migrate ArkEnv v0 → v1

**Depends on:** 03, 04  
**Blocks:** 07, 08, 11

## Goal

Move server env validation to ArkEnv v1 (`@arkenv/core`).

## Research

- https://arkenv.js.org/docs/guides/migrating-to-v1
- v0: `import arkenv from 'arkenv'` → v1: `import arkenv from '@arkenv/core'`
- CLI: `bun add -d arkenv` (optional: `arkenv check` in CI later)

## Steps

1. `cd server`
2. `bun remove arkenv` (v0 package)
3. `bun add @arkenv/core arktype@<version from task 04>`
4. `bun add -d arkenv` (CLI)
5. Update `server/src/config/env.ts`:
   - `import arkenv from "@arkenv/core"`
   - Keep `export const env = arkenv({ ... })`
   - Prefer ArkEnv v1 defaults: e.g. `PORT: "number.port = 4001"` if supported
6. Grep `from 'arkenv'` / `from "arkenv"` — should be zero runtime imports.

## Success criteria

- `bun run typecheck`
- `bun run dev` loads env (valid `.env`)

## Rollback

Restore `package.json` + `env.ts` from git.

## Completion notes (Task 05)

- `@arkenv/core@1.0.0-rc.4`, `arktype@2.2.10`; `arkenv@1.0.0-rc.3` devDependency (CLI).
- `env.ts`: `@arkenv/core`; `PORT: "number.port = 4001"` (matches `.env.example`).
- `bun run typecheck` OK; env import + dev boot OK (`PORT=40199` when 4001 in use).