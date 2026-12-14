# Task 02 — Docker and env alignment

**Depends on:** 01  
**Blocks:** 16, 18

## Goal

Fix env/compose issues so Docker matches local dev (3001/4001) and DB connectivity works in Compose.

## Problems to fix

1. **Docker DB host:** `server/.env.docker*` sets `DATABASE_HOST=localhost` but Kysely uses `env.DATABASE_HOST` in `server/src/db/database.ts`, not `DATABASE_URL`. In Compose, host must be **`mysql`**.
2. **Port defaults:** Examples use `PORT=4001` / `3001`; `server/compose.yml` may still default host map to `4010` — align defaults.
3. **Client compose build arg:** `VITE_BACKEND_URL: ${VITE_BACKEND_URL:-4010}` is a port, not a URL — use full URL default (e.g. `http://localhost:4001`).
4. **Examples:** Remove fake placeholder IDs (`laksjdf`) from `.env.example` files; use empty values + comments.
5. **JWT_SECRET:** Empty fails arkenv — examples should document generating a secret, not leave required vars blank without comment.

## Files

- `server/.env.docker`, `server/.env.docker.example`, `server/.env.example`
- `client/.env.*`, `client/compose.yml`, `server/compose.yml`
- `server/Dockerfile` (Bun 1.4.5 — keep)

## Steps

1. Set `DATABASE_HOST=mysql` for docker env files only; keep `localhost` in local `.env.example` for `bun run dev`.
2. Unify `PORT` / CORS / `VITE_BACKEND_URL` consistently (3001 ↔ 4001).
3. Fix compose defaults and document `cp .env.docker.example .env.docker`.

## Success criteria

- `cd server && bun run docker:up` — API connects to MySQL and migrates.
- `cd client && docker compose --env-file .env.docker up --build` — SPA build args are valid URLs.

## References

- `server/AGENTS.md` (CORS, Google redirect URIs)

## Checklist (task 02)

- [x] `DATABASE_HOST=mysql` in `.env.docker*`; `localhost` in `server/.env.example`
- [x] Host ports: `SERVER_PUBLISH_PORT` / compose default **4001**; client **3001**; `VITE_BACKEND_URL=http://localhost:4001`
- [x] In-container `PORT=4000` in docker env (compose maps host 4001 → 4000)
- [x] Client compose build arg default is a full URL, not a port
- [x] Example env files: no fake OAuth IDs; JWT generation documented; `cp .env.docker.example .env.docker` documented
- [x] `server/Dockerfile` → `oven/bun:1.4.5`

## Notes for later tasks

- `server/.env.example` JWT / DB password are empty — copy and fill before first `bun run dev` (arkenv rejects empty `JWT_SECRET`).
- README still documents 3000/8080 ports until task 17.