# Task 18 — Full verification checklist

**Depends on:** all prior tasks

**Verified:** 2026-12-14 (automated commands; UI left for human)

## Automated

- [x] `cd client && bun run check && bun run test && bun run build`
  - `bun run check`: exit 0 — Biome checked 167 files, no issues.
  - `bun run test` (vitest): exit 0 — 6 files, 24 tests passed.
  - `bun run build`: exit 0 — Vite production build OK (chunk size warning on `index-*.js` >500 kB, pre-existing).
- [x] `cd server && bun run typecheck`
  - exit 0 — `tsc --noEmit` clean.
- [x] `cd server && bun run migrate:latest` (against local DB)
  - exit 0 — local MySQL available; `migrateToLatest.ts` completed without error.

## Manual (you verify UI)

- [ ] **Pending user:** Email register / login / logout / refresh cookie flow
- [ ] **Pending user:** Admin route guard + `/admin/profile`
- [ ] **Pending user:** Server-side users table (pagination, filters, sort)
- [ ] **Pending user:** Roles / permissions UI
- [ ] **Pending user:** Google / Zitadel buttons when env configured (code gates buttons when `VITE_*` IDs omitted — see task 07)
- [x] `/docs` OpenAPI Scalar loads
  - Agent: `curl http://localhost:4001/docs` → **200**; HTML title `Scalar API Reference`; `GET /openapi.json` → **200**. (Server was already running on port 4001; no browser.)
- [ ] **Pending user:** Docker: server + client compose up

## Template quality

- [ ] Fresh clone → copy `.env.example` → both apps start without OAuth secrets
  - **Partial (task 07 / 18):** OAuth optional without committed secrets — server `env.ts` defaults `GOOGLE_*` / `ZITADEL_*` to `''`; client OAuth IDs are `string?`; sign-in only renders OAuth block when `VITE_GOOGLE_CLIENT_ID` or `VITE_ZITADEL_CLIENT_ID` is set. **Still required:** `JWT_SECRET` (generate per comment), working DB (`DATABASE_*` / `DATABASE_URL`), `CORS_ORIGIN` aligned with client `PORT` — none of these are OAuth secrets. **Not verified:** full fresh-clone startup in task 18.
- [x] `bun outdated` empty or pins documented in `tasks/04` (expect `arktype` pinned to 2.x while using ArkEnv)
  - **client:** only `arktype` 2.2.10 (latest within range; npm latest 3.0.6) — documented in `tasks/04-verify-latest-peer-matrix.md`.
  - **server:** same `arktype` pin.
  - `jotai@^3.1.0`, `motion@^15.0.2` — no outdated entries (tasks 13/14).
- [x] No secrets in committed `.env.example` files
  - `server/.env.example` / `client/.env.example`: OAuth, JWT, and DB password keys are **empty placeholders**; only local dev URLs/hosts filled (`localhost`, empty root password in URL). No hardcoded JWT, fake OAuth client IDs, or real passwords.

## Residual risks / notes

- Vite build emits large-chunk warning (`index-*.js` ~532 kB gzip ~173 kB) — informational only.
- `@scalar/hono-api-reference` may peer-warn on Hono 5 (noted in task 04); `/docs` smoke OK on running server.
- Docker compose not exercised in this task (user checklist item).