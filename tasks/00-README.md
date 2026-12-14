# Dependency overhaul — task index

Template-wide upgrade to latest majors (Dec 2026). Execute tasks in numeric order unless noted.

## Prerequisites

- Bun ≥ 1.4.5 (match `server/Dockerfile`)
- Node ≥ 22.12 if any Node-only tooling runs (Jotai 3, Vite 8, Hono 5 docs)
- Clean git branch; commit or stash unrelated work first

## Verify after every major task

- `server/`: `bun run typecheck`
- `client/`: `bun run build` && `bun test`
- Optional: `cd server && bun run docker:up` / `cd client && bun run docker:up`

## ArkType policy (entire overhaul)

**Stay on ArkType 2.x** for client and server while using ArkEnv v1.

`@arkenv/core` and `@arkenv/vite-plugin` peer **`arktype ^2`**. Do **not** upgrade to ArkType 3 in this pass — no `arktype@latest`, no peer overrides, no exceptions.

- Target: **latest 2.x** only (Task 08).
- Task `09` is a **future watchlist** — skip until ArkEnv documents ArkType 3 support.

Track: https://arkenv.js.org/docs/guides/migrating-to-v1

## Task list

1. `01` — Baseline
2. `02` — Docker/env (blocks compose testing)
3. `03` — Server TS config
4. `04` — Peer matrix / target versions
5. `05`–`08` — ArkEnv v1 + arktype 2 latest + optional OAuth
6. `09` — **SKIP** (ArkType 3 deferred until ArkEnv supports it)
7. `10`–`12` — Hono 5 + bulk latest deps (keep `arktype@^2`)
8. `13`–`15` — Jotai, Motion, TanStack polish
9. `16`–`18` — Docker docs + full verification

## References

- Hono v5: https://hono.dev/docs/guides/migrating-to-v5
- ArkEnv v1: https://arkenv.js.org/docs/guides/migrating-to-v1
- ArkType 3 (deferred): https://arktype.io/docs/upgrading — use only after ArkEnv peers allow v3
- Jotai 3: https://github.com/pmndrs/jotai/blob/main/docs/guides/migrating-to-v3.mdx
- Motion 15: https://motion.dev/docs/react-upgrade-guide
- TanStack Router + Vite: https://tanstack.com/router/latest/docs/installation/with-vite