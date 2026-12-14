# Task 04 — Verify latest peer dependency matrix

**Depends on:** 01  
**Blocks:** 05–12

## Goal

Decide exact “latest” versions that **install together** without `--force`.

## Steps

1. Check npm peers (readonly):
   - `@arkenv/core`, `@arkenv/vite-plugin`, `arktype`, `hono`, `@hono/bun`
2. **ArkType:** pin **`arktype@^2`** (latest 2.x only). Do not probe `arktype@latest` / v3 while ArkEnv is in use — see `00-README.md`.
3. Dry-run installs (throwaway branch OK):

```bash
cd server && bun add hono@latest @hono/bun@latest @arkenv/core@latest 'arktype@^2'
cd client && bun add @arkenv/core@latest @arkenv/vite-plugin@latest 'arktype@^2'
```

4. Write resolved target versions at the bottom of this file. Confirm both `package.json` files keep `arktype` on **2.x**.

## Success criteria

- A written version table for server + client `package.json` bumps.

## Resolved versions

<!-- Fill in after running task 04 -->

| Package | Client | Server | Notes |
| -------- | ------ | ------ | ----- |
| arktype | | | |
| @arkenv/core | | | |
| @arkenv/vite-plugin | | | |
| hono | | | |
| @hono/bun | | N/A | |