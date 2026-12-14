# Task 01 — Baseline and prerequisites

**Depends on:** none  
**Blocks:** everything

## Goal

Record current versions and a green baseline before upgrades.

## Steps

1. From repo root:
   - `cd client && bun outdated`
   - `cd server && bun outdated`
2. Capture outputs in a short comment at the bottom of this file (date + Bun version).
3. Run baseline checks:
   - `cd client && bun run check && bun test && bun run build`
   - `cd server && bun run typecheck`
4. Note failing tests/build **before** upgrades (should be zero).

## Success criteria

- Baseline commands documented.
- All baseline checks pass OR failures logged as pre-existing.

## Rollback

N/A (read-only task).

## Baseline log

<!-- Task 01 run: 2026-12-14 | Bun 1.4.5 (host); server/Dockerfile is oven/bun:1.3 — 00-README targets ≥1.4.5 (Task 02) -->

### Baseline command results

| Command | Location | Result |
|---------|----------|--------|
| `bun run check` | client | **PASS** (biome, 166 files) |
| `bun test` | client | **FAIL** — 2 failed, 22 passed (see pre-existing) |
| `bun run build` | client | **PASS** (vite 8.2.2; not reached in `check && test && build` chain) |
| `bun run typecheck` | server | **FAIL** (5 TS errors; see pre-existing) |

Note: `bun run test` (vitest) **PASS** — 24/24. Repo script is vitest; bare `bun test` uses Bun runner without jsdom.

### Pre-existing failures (do not fix in Task 01)

**Client — `bun test` (2 tests)**

- `src/shared/hooks/useServerTable.test.tsx`: `ReferenceError: document is not defined` in `useServerTable` hook tests (Testing Library expects DOM; Vitest jsdom not used by Bun test runner).

**Server — `bun run typecheck`**

- `src/config/env.ts(3,20)`: expression not callable / `never`
- `src/features/role/controllers/updateRoleController.ts(9,40)`: spread types may only be created from object types
- `src/features/user/controllers/editUserController.ts(9,40)`: same spread error
- `src/index.ts(4,29)`: cannot find module `hono/bun`
- `src/index.ts(27,26)`: parameter `path` implicitly has `any` type

### `bun outdated` — client (2026-12-14)

Notable majors in **Latest** column (upgrade policy: stay arktype ^2; defer ArkType 3 per `00-README.md`):

- `@arkenv/vite-plugin` 0.1.6 → Latest 1.0.0-rc.5; `arkenv` 0.12.3 → 1.0.0-rc.3
- `arktype` 2.2.3 → Update 2.2.10 (Latest 3.0.6 — **do not take**)
- `jotai` 2.20.3 → Latest 3.1.0; `motion` 13.2.0 → Latest 15.0.2
- `react` / `react-dom` 19.2.8 → 19.3.1
- Many patch/minor updates (TanStack, tailwind 4.3.5, vite 8.4.2, vitest 5.1.2, etc.)

Full table captured at run time (35 rows); re-run `cd client && bun outdated` for current matrix.

### `bun outdated` — server (2026-12-14)

- `hono` 4.13.7 → Update 4.13.26, **Latest 5.0.2**
- `arkenv` 0.12.3 → **Latest 1.0.0-rc.3**; `arktype` 2.2.3 → Update 2.2.10 (Latest 3.0.6 — **defer**)
- `@scalar/hono-api-reference` 0.12.0 → 0.12.31; `mysql2`, `kysely`, `jose`, `google-auth-library`, `openid-client`, `@types/bun` 1.4.1 → 1.4.5, etc.

Full table: 13 packages; re-run `cd server && bun outdated` after lockfile changes.