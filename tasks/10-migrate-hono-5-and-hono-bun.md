# Task 10 — Migrate Hono 4 → 5 + @hono/bun

**Depends on:** 03, 04, 08  
**Blocks:** 11, 18

## Goal

Latest Hono with Bun adapter package.

## Research

- https://hono.dev/docs/guides/migrating-to-v5
- Signed cookies: this project uses manual JWT cookies — **no** Hono signed-cookie migration expected.

## Steps

1. `cd server && bun add hono@latest @hono/bun@latest`
2. `server/src/index.ts`: `import { serveStatic } from "@hono/bun"`
3. Controllers using `await c.req.json()` — pass generic or validate immediately:

```ts
const body = await c.req.json<unknown>();
// then validateData(body, schema)
```

4. `parseListQuery(c.req.query())` — already typed `Record<string, string | undefined>`; ensure call site matches Hono 5 query typing.
5. Grep `hono/bun` — zero results.
6. `bun run typecheck` && `bun run dev` — smoke `/`, `/api/me`, `/docs`.

## Success criteria

- No runtime import errors.
- Static `/uploads/*` still works.