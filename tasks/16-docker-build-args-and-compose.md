# Task 16 — Docker: client build args + Compose

**Depends on:** 02, 06

## Goal

Production Docker images match new env model.

## Steps

1. `client/Dockerfile`: add `ARG VITE_ZITADEL_CLIENT_ID` + `ENV` (mirror Google).
2. `client/compose.yml` build args: pass `VITE_ZITADEL_CLIENT_ID`.
3. Pin `oven/bun` images consistently (client builder + server).
4. Re-test full stack compose after Task 02 host fixes.

## Success criteria

- Image build with only `VITE_BACKEND_URL` + optional OAuth args.
- Full compose stack healthy.

## Completion

- [x] `client/Dockerfile`: `ARG`/`ENV` for `VITE_ZITADEL_CLIENT_ID`; builder `FROM oven/bun:1.4.5-alpine` (matches server `oven/bun:1.4.5`).
- [x] `client/compose.yml`: `VITE_ZITADEL_CLIENT_ID: ${VITE_ZITADEL_CLIENT_ID}` build arg.
- [x] `docker compose config` — client + server (exit 0).
- [x] `docker compose build` — `client-web` and `server-server` (exit 0; OAuth args empty).
- [ ] Full stack healthy on default ports — **blocked in dev env**: host `bun` listening on **4001**; `docker compose up` for server fails with bind error. Workaround: `SERVER_PUBLISH_PORT=14001 docker compose up -d` (mysql healthy).
- [x] mysql2 `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED` on Compose — fixed in `server/src/db/database.ts` (`allowPublicKeyRetrieval` when `DATABASE_HOST=mysql`; mysql2 ≥3.26 default). Verified healthy on **fresh** volume (`docker compose -p …`).
- [ ] Server healthy on **existing** `server_mysql_data` — if migrate fails with `ER_ACCESS_DENIED_ERROR`, credentials in `.env.docker` no longer match the initialized volume; fix credentials or recreate volume intentionally (`docker compose down -v`).

**Verify locally (stop host API on 4001 first):**

```bash
cd server && docker compose up --build -d && docker compose ps
cd ../client && docker compose --env-file .env.docker up --build -d && docker compose ps
```