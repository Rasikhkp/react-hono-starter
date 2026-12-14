# Task 06 — Client: migrate ArkEnv v0 → v1

**Depends on:** 04, 05  
**Blocks:** 07, 12, 16

## Goal

Canonical `env.ts` + Vite plugin (no schema in `vite.config.ts`); stop relying on ambient `import.meta.env` augmentation alone.

## Research

- https://arkenv.js.org/docs/frameworks/vite
- Plugin: `import arkenvPlugin from "@arkenv/vite-plugin"` → `plugins: [..., arkenvPlugin()]`
- Schema lives in `client/src/env.ts`

## Steps

1. `cd client`
2. Remove v0: `bun remove arkenv @arkenv/vite-plugin` (old versions)
3. Install v1: `bun add @arkenv/core arktype@<from 04>` && `bun add -d @arkenv/vite-plugin arkenv`
4. Create `src/env.ts`:

```ts
import arkenv from "@arkenv/core";

export const env = arkenv({
  VITE_BACKEND_URL: "string.url",
  VITE_GOOGLE_CLIENT_ID: "string?",
  VITE_ZITADEL_CLIENT_ID: "string?",
});
```

5. Update `vite.config.ts`:
   - Remove `Env` export and `import { type } from "arkenv"` / `arkenv(Env)`
   - Register `arkenvPlugin()`
6. Replace **all** `import.meta.env.VITE_*` with `env.VITE_*` from `@/env` or `#/env`:
   - `src/shared/lib/api.ts`
   - `src/routes/_auth-layout/*`
   - `src/shared/components/UserMenu.tsx`, `ImageUploadField.tsx`, etc.
7. Update/remove `src/vite-env.d.ts` `ImportMetaEnvAugmented` block (v1 pattern uses real module types).
8. **Plugin order (TanStack):** keep `tanstackRouter()` before `viteReact()`; place `arkenvPlugin()` per ArkEnv docs — verify dev server starts and HMR works.

## Success criteria

- `bun run dev` — invalid `.env` fails at config time (plugin)
- `bun run build` succeeds
- Grep: no remaining `import.meta.env.VITE_` (unless explicitly justified)

## Follow-up

- Update `client/AGENTS.md` env instructions (still references vite.config `Env` schema).