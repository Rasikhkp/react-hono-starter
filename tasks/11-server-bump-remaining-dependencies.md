# Task 11 — Server: bump remaining dependencies to latest

**Depends on:** 05, 08, 10

**Status:** Done (2026-12-14)

## Goal

Latest for: kysely, mysql2, jose, openid-client, google-auth-library, argon2, `@scalar/hono-api-reference`, `@types/bun`, `@types/node`, typescript, kysely-codegen.

## Steps

1. `cd server && bun update` or selective `bun add <pkg>@latest` for each dependency + devDependency — **except `arktype`**: keep `arktype@^2` (never `@latest` if that resolves to 3.x).
2. `bun run typecheck`
3. If kysely-codegen API changed, adjust `db:typegen` script or flags.
4. Open `/docs` (Scalar) after @scalar bump.

## Success criteria

- `bun outdated` shows no pending updates (or document intentional pins at bottom of this file).

## Version bumps (before → after)

| Package | Before | After |
|---------|--------|-------|
| `@scalar/hono-api-reference` | 0.12.0 | 0.12.31 |
| `argon2` | 0.45.1 | 0.45.3 |
| `google-auth-library` | 11.0.2 | 11.4.0 |
| `jose` | 6.2.12 | 6.3.1 |
| `kysely` | 0.29.5 | 0.29.9 |
| `mysql2` | 3.24.3 | 3.26.6 |
| `openid-client` | 6.8.8 | 6.9.1 |
| `@types/bun` | 1.4.1 | 1.4.5 |
| `@types/node` | 26.4.1 | 26.6.12 |
| `typescript` | ^7.0.2 | ^7.0.2 (already latest) |
| `kysely-codegen` | ^0.20.0 | ^0.20.0 (already latest) |
| `arktype` | 2.2.10 | 2.2.10 (pinned `^2`, not bumped) |

## Verification

- **typecheck:** `bun run typecheck` — pass
- **kysely-codegen:** no script/flag changes needed (`db:typegen` unchanged)
- **Scalar `/docs`:** `curl http://127.0.0.1:4001/docs` — HTTP 200, HTML title "Scalar API Reference"; `/openapi.json` — HTTP 200
- **`bun outdated`:** only `arktype` (Latest 3.x vs pinned 2.x)

## Residual risks

- Patch/minor bumps only; no code changes required. Re-verify DB migrations and OAuth flows in Task 18 if desired.

## Intentional pins

- `arktype@^2` (resolved 2.2.10) — required while using ArkEnv (see `tasks/00-README.md`)
