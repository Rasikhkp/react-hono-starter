# Task 03 — Server TypeScript module resolution

**Depends on:** 01  
**Blocks:** 10

## Goal

Prepare `server/tsconfig.json` for Hono 5 ESM subpath imports (`hono/cookie`, etc.).

## Steps

1. Add explicit compiler options (client already has these):

```json
"module": "ESNext",
"moduleResolution": "bundler",
"target": "ES2022",
"verbatimModuleSyntax": true,
"skipLibCheck": true
```

2. Run `cd server && bun run typecheck` — fix any new strict issues minimally.

## References

- https://hono.dev/docs/guides/migrating-to-v5#esm-only

## Success criteria

- `bun run typecheck` passes.

## Completion (2026-12-14)

- Added ESM/bundler compiler options to `server/tsconfig.json`.
- Fixed `verbatimModuleSyntax` type-only imports in `database.ts` and `error.ts`.
- `cd server && bun run typecheck` passes.