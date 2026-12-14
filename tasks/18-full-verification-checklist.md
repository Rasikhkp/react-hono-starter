# Task 18 — Full verification checklist

**Depends on:** all prior tasks

## Automated

- [ ] `cd client && bun run check && bun test && bun run build`
- [ ] `cd server && bun run typecheck`
- [ ] `cd server && bun run migrate:latest` (against local DB)

## Manual (you verify UI)

- [ ] Email register / login / logout / refresh cookie flow
- [ ] Admin route guard + `/admin/profile`
- [ ] Server-side users table (pagination, filters, sort)
- [ ] Roles / permissions UI
- [ ] Google / Zitadel buttons when env configured
- [ ] `/docs` OpenAPI Scalar loads
- [ ] Docker: server + client compose up

## Template quality

- [ ] Fresh clone → copy `.env.example` → both apps start without OAuth secrets
- [ ] `bun outdated` empty or pins documented in `tasks/04` (expect `arktype` pinned to 2.x while using ArkEnv)
- [ ] No secrets in committed `.env.example` files