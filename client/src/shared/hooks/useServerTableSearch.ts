import type { UseNavigateResult } from "@tanstack/react-router";
import type {
  ColumnFiltersState,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import {
  parseColumnFilters,
  type TableSearchSchema,
} from "@/shared/lib/serverSearch";

type NavigateFn = (options: { search: TableSearchSchema }) => Promise<void>;

export function useServerTableSearch(
  search: TableSearchSchema,
  navigate: UseNavigateResult<"">,
) {
  const nav = navigate as unknown as NavigateFn;

  return {
    onPaginationChange: (updater: unknown) => {
      const current = {
        pageIndex: search.page - 1,
        pageSize: search.pageSize,
      };
      const next =
        typeof updater === "function"
          ? (updater as (current: PaginationState) => PaginationState)(current)
          : (updater as PaginationState);
      const pageSizeChanged = next.pageSize !== current.pageSize;

      nav({
        search: {
          ...search,
          page: pageSizeChanged ? 1 : next.pageIndex + 1,
          pageSize: next.pageSize,
        },
      });
    },

    onSortingChange: (updater: unknown) => {
      const next =
        typeof updater === "function"
          ? (updater as (current: SortingState) => SortingState)(
              search.sort
                ? [{ id: search.sort, desc: search.order === "desc" }]
                : [],
            )
          : (updater as SortingState);

      nav({
        search: {
          ...search,
          sort: next[0]?.id,
          order: next[0]?.desc ? "desc" : "asc",
          page: 1,
        },
      });
    },

    onGlobalFilterChange: (updater: unknown) => {
      const next =
        typeof updater === "function"
          ? (updater as (current: string) => string)(search.search ?? "")
          : (updater as string);

      nav({
        search: { ...search, search: next || undefined, page: 1 },
      });
    },

    onColumnFiltersChange(updater: unknown, filterKeys: string[] = []) {
      const current = parseColumnFilters(search, filterKeys);
      const next =
        typeof updater === "function"
          ? (updater as (current: ColumnFiltersState) => ColumnFiltersState)(
              current,
            )
          : (updater as ColumnFiltersState);

      const filters: Record<string, string | undefined> = {};
      for (const f of next) {
        if (Array.isArray(f.value) && f.value.length > 0) {
          filters[f.id] = f.value.join(",");
        } else if (
          !Array.isArray(f.value) &&
          f.value !== undefined &&
          f.value !== null &&
          f.value !== ""
        ) {
          filters[f.id] = String(f.value);
        }
      }

      const nextSearch: Record<string, unknown> = { ...search };
      for (const key of filterKeys) {
        nextSearch[key] = filters[key] ?? undefined;
      }

      nav({ search: { ...nextSearch, page: 1 } as TableSearchSchema });
    },
  };
}
