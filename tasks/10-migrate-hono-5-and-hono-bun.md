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

## Completion notes (2026-12-14)

- Pinned **`hono@5.0.2`**, **`@hono/bun@1.0.1`** — install succeeded without `--force`.
- `serveStatic` import moved to `@hono/bun`; added explicit `path: string` on `rewriteRequestPath`.
- All `c.req.json()` call sites use `c.req.json<unknown>()`; `updateRoleController` / `editUserController` guard object spread before `validateData`.
- `parseListQuery(c.req.query())` — no change required; Hono 5 query typing still compatible with `Record<string, string | undefined>`.
- `bun run typecheck` — pass.
- Smoke (`PORT=4011 bun run dev`): `GET /` → 200 `OK`, `GET /api/me` → 401, `GET /docs` → 200.
- **Residual:** `@scalar/hono-api-reference@^0.12.0` peers `hono ^4.12.5`; runtime/docs OK — defer Scalar bump to task 11 unless needed.