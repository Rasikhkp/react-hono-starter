import { type } from "arktype";
import type { ListQueryParams } from "./listQueryParams";
import { validateData } from "./validateData";

export const getListQuerySchema = type({
  "page?": "string",
  "pageSize?": "string",
  "search?": "string",
  "sort?": "string",
  "order?": "'asc' | 'desc'",
  "[string]": "string | undefined",
});

export const parseListQuery = (
  rawQuery: Record<string, string | undefined>,
): ListQueryParams => {
  const validated = validateData(rawQuery, getListQuerySchema);

  const page =
    validated.page === undefined
      ? undefined
      : Math.max(1, Number(validated.page) || 1);
  const pageSize =
    validated.pageSize === undefined
      ? undefined
      : Math.min(100, Math.max(1, Number(validated.pageSize) || 10));

  return {
    page,
    pageSize,
    search: validated.search || undefined,
    sort: validated.sort || undefined,
    order: (validated.order as "asc" | "desc" | undefined) ?? undefined,
    filters: Object.fromEntries(
      Object.entries(validated).filter(
        ([key, value]) =>
          !["page", "pageSize", "search", "sort", "order"].includes(key) &&
          value !== undefined &&
          value !== null &&
          value !== "",
      ),
    ) as Record<string, unknown>,
  } satisfies ListQueryParams;
};
