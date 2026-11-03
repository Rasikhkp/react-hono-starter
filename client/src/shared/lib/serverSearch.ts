import type { ColumnFiltersState } from "@tanstack/react-table";

export type TableSearchSchema = {
  search?: string;
  page: number;
  pageSize: number;
  sort?: string;
  order?: "asc" | "desc";
  [key: string]: string | number | undefined;
};

const RESERVED_KEYS = ["search", "page", "pageSize", "sort", "order"];

export function parseTableSearch(
  input: Record<string, unknown>,
): TableSearchSchema {
  const result: Record<string, unknown> = {
    search: (input.search as string) || undefined,
    page: Math.max(1, Number(input.page) || 1),
    pageSize: Math.min(50, Math.max(1, Number(input.pageSize) || 10)),
    sort: (input.sort as string) || undefined,
    order:
      input.order === "asc" || input.order === "desc" ? input.order : undefined,
  };

  for (const key of Object.keys(input)) {
    if (RESERVED_KEYS.includes(key)) continue;

    const value = input[key];
    if (value === undefined || value === null || value === "") continue;

    result[key] = String(value);
  }

  return result as TableSearchSchema;
}

export function parseColumnFilters(
  search: TableSearchSchema,
  keys: string[],
): ColumnFiltersState {
  return keys
    .map((key) => {
      const raw = search[key];

      if (raw === undefined || raw === "") return undefined;

      return { id: key, value: String(raw).split(",") };
    })
    .filter((f): f is NonNullable<typeof f> => f !== undefined);
}

/**
 * Drops `page`/`pageSize` so list endpoints return every row matching the
 * current search and filters instead of a single page.
 */
export function withoutPagination(
  search: TableSearchSchema,
): Record<string, string | number | undefined> {
  return Object.fromEntries(
    Object.entries(search).filter(
      ([key]) => key !== "page" && key !== "pageSize",
    ),
  ) as Record<string, string | number | undefined>;
}
