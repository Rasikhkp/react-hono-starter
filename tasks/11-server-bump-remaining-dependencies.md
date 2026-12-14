# Task 11 — Server: bump remaining dependencies to latest

**Depends on:** 05, 08, 10

## Goal

Latest for: kysely, mysql2, jose, openid-client, google-auth-library, argon2, `@scalar/hono-api-reference`, `@types/bun`, `@types/node`, typescript, kysely-codegen.

## Steps

1. `cd server && bun update` or selective `bun add <pkg>@latest` for each dependency + devDependency — **except `arktype`**: keep `arktype@^2` (never `@latest` if that resolves to 3.x).
2. `bun run typecheck`
3. If kysely-codegen API changed, adjust `db:typegen` script or flags.
4. Open `/docs` (Scalar) after @scalar bump.

## Success criteria

- `bun outdated` shows no pending updates (or document intentional pins at bottom of this file).

## Intentional pins

- `arktype@^2` — required while using ArkEnv (see `tasks/00-README.md`)

<!-- Document any other versions held back after task 11 -->