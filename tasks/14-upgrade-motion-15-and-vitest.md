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

- `bun test` passes.