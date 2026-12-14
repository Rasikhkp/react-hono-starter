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