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
3. `bun test && bun run build`

## Success criteria

- No import path changes needed unless deep imports existed (should not).