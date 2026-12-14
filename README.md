# React + Hono Starter

Full-stack starter with React (Vite) frontend and Hono (Bun) backend.

## Prerequisites

- **Bun 1.4.5** (match `server/Dockerfile` and `client/Dockerfile` base images)
- **MySQL** for local API development (or run the stack with Docker Compose — see below)
- **Node ≥ 22.12** only if you run Node-only tooling alongside this repo

**ArkType:** client and server stay on **`arktype@^2`** while using ArkEnv v1 — do not upgrade to ArkType 3 until `@arkenv/core` peers allow it.

## Structure

```
client/       React SPA (Vite + TanStack Router + Tailwind CSS v4)
server/       Bun + Hono API (Kysely + MySQL)
```

## Quick start

```bash
# Install dependencies
cd client && bun install
cd ../server && bun install

# Environment (local dev)
cp client/.env.example client/.env
cp server/.env.example server/.env
# Edit server/.env — set JWT_SECRET (e.g. `openssl rand -base64 32`) and DATABASE_* for your MySQL instance.

cd server && bun run migrate:latest

# Start both (separate terminals)
cd server && bun run dev     # API at http://localhost:4001
cd client && bun run dev     # SPA at http://localhost:3001 (set PORT=3001 in client/.env; Vite defaults to 3000 if unset)
```

After the servers are running, open the SPA at **http://localhost:3001**. API docs (Scalar) live at **http://localhost:4001/docs**.

## Environment

### Local dev (`.env`)

| Package | Copy from | Notes |
|--------|-----------|--------|
| `client/` | `.env.example` → `.env` | `VITE_BACKEND_URL` must point at the API (`http://localhost:4001`). Optional `VITE_GOOGLE_CLIENT_ID` / `VITE_ZITADEL_CLIENT_ID` match server OAuth IDs when enabled. |
| `server/` | `.env.example` → `.env` | `CORS_ORIGIN` must be the exact SPA origin (`http://localhost:3001`). `GOOGLE_*` and `ZITADEL_*` are optional — leave empty to disable those sign-in buttons. |

Typed env is validated at startup (server) or at Vite config/build time (client) via **ArkEnv v1** — not raw `process.env` / `import.meta.env` in application code.

**Client** — define keys in `client/src/env.ts` and import `env` from `@/env`:

```ts
import arkenv from "@arkenv/core";

export const env = arkenv({
  VITE_BACKEND_URL: "string.url",
  VITE_GOOGLE_CLIENT_ID: "string?",
  VITE_ZITADEL_CLIENT_ID: "string?",
});
```

`client/vite.config.ts` registers `@arkenv/vite-plugin` only (no Env schema in the config file). See `client/AGENTS.md`.

**Server** — define keys in `server/src/config/env.ts`:

```ts
import arkenv from "@arkenv/core";

export const env = arkenv({
  PORT: "number.port = 4001",
  CORS_ORIGIN: "string",
  // …see server/src/config/env.ts for the full schema
});
```

Import `env` from `@/config/env` in server code. See `server/AGENTS.md`.

### Docker (`.env.docker`)

Do not commit `.env.docker`. Copy the examples before `docker compose up`:

```bash
# API + MySQL
cd server
cp .env.docker.example .env.docker
bun run docker:up          # host API port 4001 by default (see SERVER_PUBLISH_PORT)

# SPA (nginx)
cd client
cp .env.docker.example .env.docker
bun run docker:up          # uses --env-file .env.docker; host web port 3001 by default
```

`client/.env.docker` holds **public** `VITE_*` build args only. Secrets (`JWT_SECRET`, `GOOGLE_CLIENT_SECRET`, DB passwords) belong in `server/.env.docker`. Align `CORS_ORIGIN` in the server file with the URL you use to open the client (`http://localhost:3001` with default ports).

## Client

React 19 SPA with TanStack Router, TanStack Query, TanStack Form, Jotai, ky, and Tailwind CSS v4.

See `client/AGENTS.md` for detailed architecture — layout, API calls, auth, forms, data tables (client & server-side), and feature creation checklist.

## Server

Bun + **Hono 5** API with Kysely (MySQL), **arktype 2.x** validation, JWT auth, and cookie-based sessions. Static uploads are served via `@hono/bun` (`serveStatic`); the app exports a Bun `fetch` listener from `src/index.ts`.

See `server/AGENTS.md` for detailed architecture — routing, auth, validation, paginated list endpoints (`buildListQuery`), error handling, and feature creation checklist.

## Key features

- **Authentication:** Google Sign-In, Zitadel OIDC, email/password, HTTP-only cookies (access + refresh tokens), role-based permissions
- **Data tables:** Client-side (in-memory) or server-side (URL search params) — both with sorting, filtering, search, pagination, skeleton loading
- **Forms:** TanStack Form with arktype validation and reusable field components (`TextField`, `SelectField`, `PasswordField`, `CheckboxField`, `ImageUploadField`)
- **UI:** Tailwind CSS v4 with @base-ui/react primitives, dark mode, responsive sidebar layout
- **RBAC:** Role-based access control with granular permissions middleware
- **File uploads:** Avatar upload with local storage