# Task 07 — Optional OAuth / Zitadel env keys

**Depends on:** 05, 06  
**Blocks:** 17  
**Status:** Done

## Goal

Template should boot without Google/Zitadel configured; UI already gates on `VITE_*` presence.

## Steps

1. Server `env.ts`: change OAuth-related keys to optional where appropriate:
   - `"string?"` or default `""` for `GOOGLE_*`, `ZITADEL_*` if services tolerate empty
2. Audit services that read env at import time:
   - `googleSignIn.ts`, `getZitadelAuthUrl.ts`
   - Ensure routes return clear errors if OAuth used but env missing (not crash at startup)
3. Mirror optional fields in `client/src/env.ts`.
4. Align `.env.example` comments with Google Console / Zitadel setup.

## Success criteria

- Fresh clone: copy examples, set only DB + JWT, `bun run dev` works on both apps.
- Sign-in page hides OAuth buttons when IDs omitted.

## Implementation notes

- Server OAuth keys use `string = ''` (same as `COOKIE_PREFIX`).
- Client `VITE_GOOGLE_CLIENT_ID` / `VITE_ZITADEL_CLIENT_ID` were already `string?` (task 06).
- `signInWithGoogle` / `getZitadelAuthUrl` return **503** + `VALIDATION_ERROR` when env incomplete (not at import/startup).