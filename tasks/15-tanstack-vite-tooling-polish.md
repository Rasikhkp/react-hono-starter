# Task 15 — TanStack + Vite 8 tooling polish

**Depends on:** 12 (can run in parallel with 13–14)

## Goal

Align with current TanStack + Vite 8 practices.

## Checklist

1. **Plugin order:** `devtools` → `tailwindcss` → `tanstackRouter` → `viteReact` → `arkenvPlugin` — confirm against TanStack + ArkEnv docs; fix if route generation breaks.
2. **Vite 8:** keep `resolve.tsconfigPaths: true` (no `vite-tsconfig-paths`).
3. **Biome:** `routeTree.gen.ts` excluded (already in `biome.json`).
4. Optional `.vscode/settings.json` at repo root: readonly/watcher exclude `routeTree.gen.ts` (TanStack docs).
5. Run `bun run build` and confirm route code-splitting chunks exist.

## References

- TanStack router-plugin: router plugin **must** be before React plugin.
- https://tanstack.com/router/latest/docs/installation/with-vite

## Success criteria

- `bun run build` produces route chunks; dev server generates `routeTree.gen.ts` on route edits.