# Task 14 — Motion 15 + Vitest/jsdom

**Depends on:** 12

## Goal

`motion@latest` (15.x), `jsdom@latest`, `vitest@latest`.

## Research

- https://motion.dev/docs/react-upgrade-guide (15.0 — SVG styles, pathSpacing, async layout/drag)
- Files: `shared/components/ui/{user,users-round,key-circle,home}.tsx`, `motion/*`, tests if any.

## Steps

1. `bun add motion@latest` && devDeps `jsdom vitest`
2. Visual smoke (you verify UI): animated sidebar + icon micro-animations.
3. If Vitest fails on layout/drag timing: add setup with `preloadFeatures` from `motion/react` in test setup file (create if missing):

```ts
import { preloadFeatures } from "motion/react";

beforeAll(async () => {
  await preloadFeatures();
});
```

4. `AnimatePresence` + `inert` on exit — update tests only if asserting exiting nodes.

## Success criteria

- `bun run test` passes.
- `bun run build` passes.

## Completion

- **Status:** Done
- **Versions:** `motion@15.0.2` (`^15.0.2` in package.json); `jsdom@31.3.0`, `vitest@5.1.2` (unchanged, already latest)
- **Files changed:** `client/package.json`, `client/bun.lock` only (no application or test code changes)
- **preloadFeatures:** Not added — Vitest passed without async layout/drag preload
- **AnimatePresence + inert:** No tests assert exiting nodes; no test updates
- **Tests:** `bun run test` — 6 files, 24 tests passed
- **Build:** `bun run build` — succeeded (~648ms)
- **Residual risks:**
  - **SVG icon micro-animations** (`user.tsx`, `home.tsx` use `pathOffset`/`pathLength`): Motion 15 defaults `pathSpacing` to `1 - pathLength` when unset; draw-in from 0→1 should match v13/v14 — user should visually verify hover icons
  - **SVG values as styles:** CSS rules overriding animated `fill`/`stroke` on `motion` SVG elements may behave differently — icons use Motion props, not conflicting stylesheets
  - **Lazy layout/drag:** Sidebar `layout`/`layoutId` load on first use — slightly different first-interaction timing in production (smaller initial bundle; build shows `drag-measure` / `layout-fetched` chunks)
  - **Exiting nodes inert:** `AnimatePresence` exits now set `inert` — relevant if future tests query clickable/focusable exiting elements