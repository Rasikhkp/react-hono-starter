# Task 17 — Update README and AGENTS.md

**Depends on:** 06, 07, 10, 12

## Goal

Docs match post-overhaul reality.

## Files

- `README.md` — ports (3001/4001), Bun version, env setup, ArkEnv `src/env.ts` pattern
- `client/AGENTS.md` — env section (remove vite.config Env schema; document `#/env` or `@/env`)
- `server/AGENTS.md` — `@arkenv/core`, Hono 5, optional OAuth env

## Success criteria

- [x] New project steps work from README alone.
- [x] Root `README.md`: Bun 1.4.5, ports 3001/4001, ArkEnv patterns, `cp .env.docker.example` Docker notes, arktype 2.x policy.
- [x] `client/AGENTS.md`: dedicated Environment section (`@/env`, vite plugin only, no schema in vite.config).
- [x] `server/AGENTS.md`: Hono 5 + `@hono/bun`, `@arkenv/core`, optional Google/Zitadel env, `c.req.json<unknown>()`.

## Completion notes

- `server/README.md` updated to default API port **4001** and `/docs` (review follow-up).