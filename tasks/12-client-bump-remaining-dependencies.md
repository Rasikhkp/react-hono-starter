# Task 12 — Client: bump remaining dependencies to latest

**Depends on:** 06, 08, 15 (partial overlap OK)

## Goal

Latest React, Vite, Vitest, TanStack packages, Tailwind 4, ky, biome, base-ui, etc.

## Steps

1. **ArkType:** stay on `arktype@^2` when updating other packages — do not `bun add arktype@latest`.
2. Bump TanStack **together**: `@tanstack/react-router`, `@tanstack/router-plugin`, `@tanstack/react-router-devtools`, query, form, table, devtools packages.
3. `bun add -D vite@latest vitest@latest @vitejs/plugin-react@latest typescript@latest @biomejs/biome@latest`
4. Update `biome.json` `$schema` URL to match installed Biome version.
5. `bun run check && bun test && bun run build`

## Success criteria

- Clean `bun outdated` (except documented pins).

## Intentional pins

- `arktype@^2` — required while using ArkEnv (see `tasks/00-README.md`)
- `jotai@^2.20.3` — Task 13 (Jotai 3 migration)
- `motion@^13.2.0` — Task 14 (Motion 15); npm “Update” 13.5.1 left for that pass

<!-- Document any other versions held back after task 12 -->

## Key version bumps

| Package | Before | After |
|---------|--------|-------|
| `@tanstack/react-router` | 1.169.2 | 1.171.0 |
| `@tanstack/router-plugin` | 1.167.35 | 1.170.1 |
| `@tanstack/react-router-devtools` | 1.166.13 | 1.167.5 |
| `@tanstack/react-query` (+ devtools) | 5.102.8 | 5.108.7 |
| `@tanstack/react-form` | 1.33.5 | 1.33.6 |
| `@tanstack/react-table` | 9.2.4 | 9.3.1 |
| `@tanstack/react-devtools` | 0.10.2 | 0.10.15 |
| `@tanstack/devtools-vite` | 0.6.0 | 0.8.7 |
| `vite` / `vitest` | 8.2.2 / 5.0.0 | 8.4.2 / 5.1.2 |
| `@vitejs/plugin-react` | 6.1.1 | 6.3.1 |
| `@biomejs/biome` | 2.5.12 | 2.6.11 |
| `react` / `react-dom` | 19.2.8 | 19.3.1 |
| `tailwindcss` / `@tailwindcss/vite` | 4.3.3 | 4.3.5 |
| `ky` | 2.1.0 | 2.3.0 |
| `@base-ui/react` | 1.8.0 | 1.9.0 |
| `lucide-react` | 1.41.0 | 1.91.0 |
| `jsdom` | 30.0.1 | 31.3.0 |
| `arktype` | 2.2.10 | 2.2.10 (pinned `^2`, not bumped) |

## Code fixes

- **Biome 2.6** `noComponentHookFactories`: moved `CalendarChevron` to module scope in `src/shared/components/ui/calendar.tsx`.
- **Biome format**: single-line union in `useMediaQuery.ts`.

## Verification

- **check:** `bun run check` — pass
- **test:** `bun run test` (vitest) — 6 files, 24 tests — pass
- **build:** `bun run build` — pass (`@tanstack/devtools-vite` strips devtools from production `__root.tsx` as expected)
- **`bun outdated`:** only `arktype` (Latest 3.x), `jotai` (Latest 3.x), `motion` (Latest 15.x / Update 13.5.1)

## Residual risks

- TanStack Router packages may drift patch versions across `@tanstack/react-router` vs `@tanstack/react-router-devtools` on npm; versions are whatever `@latest` resolved together.
- `@tanstack/devtools-vite@0.8.x` is a larger jump from 0.6.x; vite plugin order unchanged (`devtools` → `tailwindcss` → `tanstackRouter` → `arkenv` → `react`).
- Biome 2.6 may flag new rules on future code; run `bun run check` after edits.