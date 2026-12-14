# Task 13 — Upgrade Jotai 2 → 3

**Depends on:** 12

## Goal

`jotai@latest` (3.x).

## Research

- https://github.com/pmndrs/jotai/blob/main/docs/guides/migrating-to-v3.mdx
- Repo uses: `useAtom`, `useSetAtom`, `useAtomValue`, `atomWithStorage` — all supported.

## Steps

1. `cd client && bun add jotai@latest`
2. Grep removed APIs: `atomFamily`, `loadable`, `useReducerAtom`, `{ delay:` on hooks — expect none.
3. `bun run test && bun run build`

## Success criteria

- No import path changes needed unless deep imports existed (should not).

## Completion

- **Status:** Done
- **Version:** `jotai@3.1.0` (`^3.1.0` in package.json)
- **Files changed:** `client/package.json`, `client/bun.lock` only (no application code changes)
- **Removed-API grep:** No `atomFamily`, `loadable`, or `useReducerAtom`; `delay:` hits are Motion/animation/debounce only, not Jotai hooks
- **Tests:** `bun run test` — 6 files, 24 tests passed
- **Build:** `bun run build` — succeeded
- **Residual risks:**
  - v3 [subtle `useAtomValue` mount-timing change](https://github.com/pmndrs/jotai/blob/main/docs/core/use-atom.mdx#a-subtle-mount-timing-change-in-v3) — repo has no async atoms today
  - ESM-only package; fine for Vite
  - Migration guide requires Node `>=22.12.0` — align CI/dev machines if not already