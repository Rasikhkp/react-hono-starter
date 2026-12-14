# Task 08 — ArkType latest 2.x (ceiling while using ArkEnv)

**Depends on:** 05, 06, 04  
**Blocks:** 10 (skip Task 09)

## Goal

Bump `arktype` to latest **2.x** on client + server. This is the **maximum** ArkType version for this overhaul — do not upgrade to 3 until ArkEnv supports it (see Task 09).

## Steps

1. `cd server && bun add arktype@^2`
2. `cd client && bun add arktype@^2`
3. Run typecheck/build/tests.

## Success criteria

- No schema code changes required OR minimal fixes only.