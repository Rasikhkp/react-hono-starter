To install dependencies:

```sh
bun install
```

To run:

```sh
cp .env.example .env   # set JWT_SECRET and DATABASE_* for your MySQL instance
bun run migrate:latest
bun run dev
```

API: **http://localhost:4001** (default `PORT` in `.env.example`). OpenAPI UI (Scalar): **http://localhost:4001/docs**.

See the repo root `README.md` and `server/AGENTS.md` for env, Docker, and architecture.