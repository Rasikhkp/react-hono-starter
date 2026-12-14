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

# Client (`client/`) — agent guide

Vite + React + TanStack Router (file routes) + TanStack Query/Form + Jotai + ky.

## Layout

```
src/
  routes/               # TanStack Router file-based routes (__root.tsx, index.tsx, etc.)
    _auth-layout/       # Sign-in/up — redirects if session already valid
    admin/              # Protected shell (sidebar); session check in route beforeLoad; profile: routes/admin/profile.tsx (UserMenu, not sidebar nav)
  features/profile/     # Account settings UI (AccountProfile + cards); composed by admin/profile route
  features/<feature>/   # Domain UI: components, schemas (e.g. auth/, user/, profile/)
  shared/
    atoms/              # Jotai atoms (e.g. authAtom)
    components/         # UI primitives & composites (buttons, dialogs, tables, …)
    hooks/
    lib/                # api.ts, safeFetch, form helpers, utilities
```

## Imports

- Alias: `#/*` maps to `./src/*` (**package.json** `imports`).
- **`@/*`** also maps to `./src/*` in **tsconfig** — both appear in the codebase; follow the style of the file you are editing.

## Environment

- **Schema:** `src/env.ts` uses **`@arkenv/core`** (`arkenv({ … })`). Add new `VITE_*` keys there first.
- **Vite:** `vite.config.ts` registers **`arkenvPlugin()`** from `@arkenv/vite-plugin` only — there is **no** Env schema or `arkenv()` call in `vite.config.ts`.
- **Usage:** `import { env } from "@/env"` (or `#/env`) and read `env.VITE_*`. Do **not** use `import.meta.env` for application config.
- **Local files:** copy `client/.env.example` → `.env`. For Docker builds, copy `.env.docker.example` → `.env.docker` and use `bun run docker:up` (see root `README.md`).
- **Dev port:** optional `PORT` in `.env` (example uses **3001**); Vite falls back to **3000** when unset (`vite.config.ts` `server.port`).
- **Validation deps:** stay on **`arktype@^2`** with ArkEnv v1 — do not bump to ArkType 3 while `@arkenv/vite-plugin` peers `arktype ^2`.

## API calls

1. Prefer the shared **`ky` instance**: `api` from `@/shared/lib/api` (base URL `/api/` under `env.VITE_BACKEND_URL` from `@/env`).
2. Always pass **`credentials: "include"`** for routes that rely on HTTP-only auth cookies (`/me`, logout, mutate user routes, etc.).
3. **`api` hook behavior**: On `UNAUTHORIZED` responses, ky attempts **`POST …/auth/refresh`** once and retries — new cookie-authenticated endpoints should return the same `{ data, error }` shape when using this client.

## Backend response shape

Expect JSON shaped like:

```json
{ "data": ..., "error": { "type": "...", "message": "..." } | null }
```

Use **`safeFetch`** from `@/shared/lib/safeFetch` around `api` chains when handling errors in UI without throwing.

## Routing & auth UX

1. **`/admin`** `beforeLoad`: if `authAtom` empty, call `GET api/me` with credentials; on `UNAUTHORIZED`, `redirect` to `/sign-in` with `search.redirect` preserving return URL.
2. **`/_auth-layout`** `beforeLoad`: opposite — if cookie session exists (`me` succeeds), redirect to `/admin`.
3. After login/register, **`store.set(authAtom, user)`** using the jotai **`store`** from `@/shared/lib/store` so route guards see consistency.
4. **`/admin/profile`**: account profile (name, email, passwords, Google linking) — linked from **`UserMenu`**, not the main sidebar. On that route, **`AppSidebar`** shows only **Back to admin** (`/admin`).

## Forms & validation

- Use **`useAppForm`** from `@/shared/lib/form` with **TanStack Form** validators.
- Mirror server rules with **arktype** schemas colocated near the feature (`features/auth/schemas`, etc.) — keep naming aligned with backend schemas where possible.
- Available field components registered in `@/shared/lib/form`: `TextField`, `PasswordField`, `CheckboxField`, `ImageUploadField`, `SelectField`.
- `SelectField` is a multi-select using `@base-ui/react/select` with `multiple` prop. Usage:
  ```tsx
  <form.AppField name="roleIds">
    {(field) => (
      <field.SelectField
        label="Roles"
        options={roleOptions}          // { label: string; value: string }[]
        placeholder="Select roles..."
      />
    )}
  </form.AppField>
  ```
- To add a new field component: create it in `shared/components/form/` following the `TextField` pattern (uses `useFieldContext`), then register it in `shared/lib/form.ts` under `fieldComponents`.

## Data tables

Two modes available: **client-side** (default) and **server-side** (opt-in via `ServerDataTable`).

### Client-side (`DataTable`)

- Use `DataTable` from `@/shared/components/data-table/DataTable`.
- State (sorting, filtering, pagination, search) is managed locally via `useDataTable` hook.
- All data is fetched upfront as a single array.
- Supports: column-click sorting (asc/desc toggle), sort dropdown presets, filter popover (select/checkbox/radio/multi-search/date-range/number-range), debounced search, bulk delete, export, top & bottom pagination, skeleton loading.
- Date-range, number-range, and multi-search filters are designed for server-side tables. Client-side tables need an explicit column `filterFn` for those types.

```tsx
import { DataTable } from "@/shared/components/data-table/DataTable";

<DataTable
  data={data}
  columns={columns}
  isLoading={isLoading}
  isError={isError}
  sortableColumns={sortableColumns}   // optional
  filterableColumns={filterableColumns} // optional
  defaultSort={[{ id: "createdAt", desc: true }]}
  onDeleteMany={...}  // optional
/>
```

### Server-side (`ServerDataTable`)

- State lives in **URL search params** (source of truth).
- Use `ServerDataTable` from `@/shared/components/data-table/ServerDataTable`.
- Use `useServerTable` hook (used internally by `ServerDataTable`). It sets
  `manualPagination`, `manualSorting`, `manualFiltering`, and a no-op `manual`
  filter function so v9 resolves filter values cleanly.
- Per-slice `on[State]Change` callbacks are required for controlled state in
  TanStack Table v9.
- Route pattern:
  ```tsx
  const FILTER_KEYS = ["status", "createdAt"];

  const Route = createFileRoute("/admin/my-feature")({
    validateSearch: parseTableSearch,
    component: RouteComponent,
  });

  function RouteComponent() {
    const search = Route.useSearch();
    const navigate = Route.useNavigate();
    const tableHandlers = useServerTableSearch(search, navigate);
    const columnFilters = parseColumnFilters(search, FILTER_KEYS);

    const query = useQuery({
      queryKey: ["my-feature", search],
      queryFn: () => api
        .get("my-feature", {
          credentials: "include",
          searchParams: toApiSearch(search, ["createdAt"]),
        })
        .json<{ data: PaginatedResponse<MyType> | null }>(),
      placeholderData: keepPreviousData,
    });

    return (
      <ServerDataTable
        data={result?.data ?? []}
        pageCount={result?.pagination.totalPages ?? 0}
        totalRowCount={result?.pagination.total ?? 0}
        columns={columns}
        isLoading={query.isLoading}
        isError={query.isError}
        state={{
          pagination: { pageIndex: search.page - 1, pageSize: search.pageSize },
          sorting: search.sort ? [{ id: search.sort, desc: search.order === "desc" }] : [],
          globalFilter: search.search ?? "",
          columnFilters,
        }}
        onPaginationChange={tableHandlers.onPaginationChange}
        onSortingChange={tableHandlers.onSortingChange}
        onGlobalFilterChange={tableHandlers.onGlobalFilterChange}
        onColumnFiltersChange={(updater) =>
          tableHandlers.onColumnFiltersChange(updater, FILTER_KEYS)
        }
        sortableColumns={...}
        filterableColumns={...}
      />
    );
  }
  ```
- `parseTableSearch` / `parseColumnFilters` / `withoutPagination` live in
  `@/shared/lib/serverSearch`; `toApiSearch` lives in
  `@/shared/lib/apiDateFilters`.
- Server returns `PaginatedResponse<T>`: `{ data: T[], pagination: { page, pageSize, total, totalPages } }`.
- Use `buildListQuery` from `server/src/lib/listQuery.ts` on the server for paginated queries.
- Parse query params with `parseListQuery` from `server/src/lib/parseListQuery.ts`.
- See `routes/admin/demo-server-table.tsx` and `routes/admin/users.tsx` for
  complete working examples.

### Column definitions

- Columns use `ColumnDef<T>` from `@tanstack/react-table`.
- Enable sorting with `enableSorting: true`. Disable with `enableSorting: false`.
- Custom filter functions can be defined via `filterFn` (built-in: `"fuzzy"` for fuzzy text search).
- See `features/user/lib/userColumns.tsx` for an example.

### Filterable & sortable columns

- `sortableColumns: SortableColumn[]` — predefined sort presets shown in a dropdown.
- `filterableColumns: FilterableColumn[]` — column filters shown in the filter popover. Supports `"select"`, `"checkbox"`, `"radio"`, `"multi-search"`, `"date-range"`, and `"number-range"` types, with `multiple: true/false`.
- Filterable column `id` values must match the table column ids.

## New feature checklist

1. If it needs screens: add route(s) under `src/routes/` using TanStack Router file conventions (`createFileRoute`).
2. UI + logic live under **`src/features/<feature>/`**; reuse **`shared/components`** and **`shared/lib`** before adding primitives.
3. Data fetching: TanStack Query where caching/loading/error states matter; keep **`credentials: "include"`** for cookie-backed APIs.
4. Env: add typed keys to **`src/env.ts`** (ArkEnv + `@arkenv/vite-plugin`) and consume via **`import { env } from "@/env"`** — do not read **`import.meta.env`** for app config.

## Tooling

- Biome — `bun check` / lint / format (see **`package.json`** scripts).
- Devtools: TanStack Router + Query panels are wired from **`routes/__root.tsx`**.
