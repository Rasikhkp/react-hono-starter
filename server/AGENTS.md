# Agent Guidelines

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 5. Never Start a Browser

Do not open, launch, or automate any browser, even if browser tools are available. Do not use browser-based verification, screenshots, or UI automation. Verify work with typechecks, tests, builds, and non-browser commands only.

---

# Server (`server/`) — agent guide

Bun + **Hono 5** API (`hono@5`). Runtime uses Bun’s default export from `src/index.ts` (`port: env.PORT`, `fetch: app.fetch`). **`@hono/bun`** supplies Bun-specific helpers (e.g. `serveStatic` for `/uploads`). Prefer matching existing feature layout and patterns below when adding endpoints or business logic.

## Layout

```
src/
  index.ts              # App mount: CORS (env.CORS_ORIGIN), public/protected routers, `/api` prefix
  config/env.ts         # @arkenv/core — validated env (add new vars here first)
  db/
    database.ts         # Kysely instance
    schema.ts           # codegen output — do not hand-edit for new columns; migrate + codegen
    migrations/
   lib/                  # shared helpers (jwt, cookie, validateData, errors, hashing, listQuery, etc.)
  middlewares/
    authMiddleware.ts   # Validates `access_token` cookie, attaches `User` subset to context
  features/<feature>/
    routes.ts           # Hono router: binds paths → controllers only
    controllers/        # HTTP: parse body/params → validate → call service → JSON response + cookies when needed
    services/           # DB + domain logic — no `Context`; throw `AppError` for expected failures
    schemas/            # arktype schemas for inbound payloads
```

## Mounting routes

- **Public**: add to `publicApi` in `src/routes.ts` (e.g. `publicApi.route("/auth", authRoutes)`).
- **Protected** (logged-in cookie session): attach routes to `protectedApi` **after** `protectedApi.use("*", authMiddleware)`.
- Preserve response shape:

```json
{ "data": <payload | null>, "error": { "type": "...", "message": "..." } | null }
```

Success uses `data`; errors use `error` plus appropriate HTTP status. `AppError` is converted in the global `onError` handler in `index.ts`.

## Authentication

- **Google Sign-In**: `GOOGLE_REDIRECT_URI` in `server/.env` must be the SPA origin string that matches GIS popup behavior and **Authorized redirect URIs** in Google Cloud Console (`localhost` vs `127.0.0.1` must stay consistent). Restart the dev server after changing `server/.env`.
- **CORS**: `CORS_ORIGIN` in `server/.env` must be the exact browser origin of the SPA (scheme + host + port), e.g. `http://localhost:3001`, so credentialed cookie requests from the client are allowed. If the SPA runs on another deployment, set **`CORS_ORIGIN`** to that public origin (including with **`Docker Compose`**: copy **`.env.docker.example`** → **`.env.docker`**, then **`compose.yml`** / `bun run docker:up`).
- **Optional OAuth env** (in `src/config/env.ts`, defaults to empty = disabled): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`; `ZITADEL_CLIENT_ID`, `ZITADEL_REDIRECT_URI`, `ZITADEL_URL`. Matching `VITE_*` IDs on the client when a provider is enabled — see `.env.example` comments.
- **Self-service profile**: `PATCH /api/me` updates **`name`** and **`email`** for the authenticated user only; **`oldPassword`** + **`newPassword`** together rotate the password (first password still uses `POST /api/auth/set-password`). Changing **`email`** sets **`isEmailVerified`** to **`0`** until email verification exists; duplicate emails return **`409`**.
- **Cookies**: login, register, and Google sign-in set `access_token` (`path=/`, 15 minutes) and `refresh_token` (`path=/api/auth`, 7 days) through `setAuthCookies`. Logout and password change denylist access tokens so they stop working before expiry; deactivating a user does the same.
- **Protected handlers**: rely on `c.get("user")` after middleware — do not duplicate JWT parsing in controllers unless there is a special case.
- **Logout / refresh**: follow existing `@/features/auth/controllers` patterns (cookie names: `access_token`, `refresh_token`).

## Paginated list endpoints

For feature list views that need server-side pagination, sorting, and filtering:

1. Use `buildListQuery` from `@/lib/listQuery` in the **service**.
2. The endpoint should accept query params: `search`, `page`, `pageSize`, `sort`, `order`, plus feature-specific filter keys.
3. Return `PaginatedResponse<T>` shape — `{ data: T[], pagination: { page, pageSize, total, totalPages } }`.
4. On the client, use `ServerDataTable` + TanStack Router `search` params (see `client/AGENTS.md`).

## Validation

1. Define an **arktype 2.x** schema in `features/<feature>/schemas/` (see `features/auth/schemas` or `features/user/schemas`). Keep **`arktype@^2`** while using ArkEnv — do not upgrade to ArkType 3 until `@arkenv/core` peers allow it.
2. In controllers, parse JSON with Hono 5’s generic, then validate:

```ts
const body = await c.req.json<unknown>();
const validated = validateData(body, mySchema);
```

(Use the same pattern for params when accepting structured input.)
3. `validateData` throws `AppError` with `ERROR_TYPES.VALIDATION_ERROR` — do not duplicate that branching.

## Data access

- Use **Kysely** (`db` from `@/db/database`) in **services**, not controllers.
- Types come from `@/db/schema` (`DB`, table row types).
- Prefer **camelCase** in application code — DB column naming follows migrations/schema as generated.

## Errors

- Use `AppError` + `ERROR_TYPES` from `@/lib/error` for predictable failures (401, 404, 409, etc.).
- Do not leak raw DB/driver errors to clients unless intentionally wrapped.

## New feature checklist

1. `features/<name>/schemas/` — request DTO arktype types.
2. `features/<name>/services/` — core logic + DB queries.
3. `features/<name>/controllers/` — thin HTTP layer.
4. `features/<name>/routes.ts` — wire methods and paths.
5. Mount router in `src/routes.ts` (public vs protected).
6. If persistence changes: migration under `src/db/migrations`, then regenerate types (`pnpm` / README scripts for codegen).
7. If the feature needs a paginated list view:
   - Server: use `buildListQuery` from `@/lib/listQuery` in the service.
   - Client: use `ServerDataTable` with TanStack Router `search` params.
8. Update `openapi.json` if API docs must stay accurate (Scalar serves it at `/docs`).

## Imports

- Alias: `@/` → `./src/` (see `tsconfig.json`).

## Scripts (reference)

- `bun run dev` — hot reload
- `migrate:*`, `db:typegen`, `db:seed` — see `package.json`
