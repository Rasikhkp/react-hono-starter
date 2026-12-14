# Task 15 — TanStack + Vite 8 tooling polish

**Depends on:** 12 (can run in parallel with 13–14)

**Status:** Done

## Goal

Align with current TanStack + Vite 8 practices.

## Checklist

1. **Plugin order:** `devtools` → `tailwindcss` → `tanstackRouter` → `viteReact` → `arkenvPlugin` — confirm against TanStack + ArkEnv docs; fix if route generation breaks.
   - **Done:** Moved `viteReact()` before `arkenvPlugin()` (was reversed in task 06). TanStack requires router before React; ArkEnv docs do not mandate position relative to React.
2. **Vite 8:** keep `resolve.tsconfigPaths: true` (no `vite-tsconfig-paths`).
   - **Done:** unchanged in `client/vite.config.ts`.
3. **Biome:** `routeTree.gen.ts` excluded (already in `biome.json`).
   - **Done:** `!**/src/routeTree.gen.ts` in `client/biome.json`.
4. Optional `.vscode/settings.json` at repo root: readonly/watcher exclude `routeTree.gen.ts` (TanStack docs).
   - **Done:** added per TanStack VS Code recommendation.
5. Run `bun run build` and confirm route code-splitting chunks exist.
   - **Done:** build OK; per-route chunks e.g. `sign-in-*.js`, `sign-up-*.js`, `users-*.js`, `roles-*.js`, `profile-*.js`, `demo-server-table-*.js`, multiple `route-*.js`.

## References

- TanStack router-plugin: router plugin **must** be before React plugin.
- https://tanstack.com/router/latest/docs/installation/with-vite

## Success criteria

- `bun run build` produces route chunks; dev server generates `routeTree.gen.ts` on route edits.