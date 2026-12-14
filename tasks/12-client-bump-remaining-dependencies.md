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

<!-- Document any other versions held back after task 12 -->