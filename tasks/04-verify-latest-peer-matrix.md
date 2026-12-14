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

Verified **2026-12-14** with Bun **1.4.5** via `npm view` (peers) and `bun add --dry-run` (no `--force`). Package manifests and lockfiles were **not** modified.

### npm `peerDependencies` (readonly)

| Package | Peers |
| -------- | ------ |
| `@arkenv/core@1.0.0-rc.4` | `arktype: ^2.1.22` |
| `@arkenv/vite-plugin@1.0.0-rc.5` | `vite: ^4–8`, `arktype: ^2.1.22`, `@arkenv/core: ^1.0.0-0`, `@arkenv/standard: ^1.0.0-0` (last three optional in `peerDependenciesMeta`) |
| `arktype` | *(none — stay on 2.x; `npm view arktype version` is 3.x — do not use)* |
| `hono@5.0.2` | *(none)* |
| `@hono/bun@1.0.1` | `hono: >=4.13.9 \|\| ^5.0.0-0` |

Latest **arktype 2.x** on npm: **2.2.10** (`npm view arktype@2.2.10 version`). Pin **`arktype@^2`** in install commands; target lock resolution **2.2.10** (task 08).

### Dry-run commands (succeed without `--force`)

```bash
cd server && bun add --dry-run hono@latest @hono/bun@latest @arkenv/core@latest 'arktype@^2'
cd client && bun add --dry-run @arkenv/core@latest @arkenv/vite-plugin@latest 'arktype@^2'
```

With `'arktype@^2'`, dry-run may still print **2.2.3** while existing lockfiles are unchanged (current pin). Repeat with `'arktype@2.2.10'` — same other top-level versions; arktype resolves to **2.2.10** (latest 2.x).

### Target `package.json` bump table

Use **resolved** versions below when applying tasks 05–08 / 10–12. **Range** column is the suggested semver prefix for each manifest (both keep **arktype on 2.x**).

| Package | Range (client) | Range (server) | Resolved | Notes |
| -------- | -------------- | -------------- | -------- | ----- |
| `arktype` | `^2.2.10` | `^2.2.10` | `2.2.10` | Peers satisfied for ArkEnv v1; equivalent to `^2` capped at 2.x. Do **not** use `arktype@latest` (3.x). |
| `@arkenv/core` | `^1.0.0-rc.4` | `^1.0.0-rc.4` | `1.0.0-rc.4` | Replaces runtime `arkenv@0.12.3` (task 05/06). |
| `@arkenv/vite-plugin` | `^1.0.0-rc.5` | — | `1.0.0-rc.5` | Server: devDependency in task 06 only if needed; not in task 04 server install. Client Vite 8 satisfies vite peer. |
| `@arkenv/build` | *(transitive)* | — | `1.0.0-rc.4` | Pulled by `@arkenv/vite-plugin`; dep `jiti@2.7.0`. |
| `hono` | — | `^5.0.2` | `5.0.2` | `@hono/bun@1.0.1` peer satisfied. `@scalar/hono-api-reference` still peers `hono ^4.12.5` — expect peer warning until Scalar updated (later tasks). |
| `@hono/bun` | — | `^1.0.1` | `1.0.1` | Install alongside Hono 5; server entry will use `@hono/bun` adapter (task 10+). |

**ArkType 2.x confirmation:** target ranges `^2.2.10` / `^2` stay on **2.x** only (never 3.x). Latest published 2.x is **2.2.10**; apply that resolution in task 08.