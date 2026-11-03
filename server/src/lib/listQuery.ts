import { sql } from "kysely";

type ListQueryOptions<T> = {
  query: any;
  search?: {
    term: string;
    columns: readonly string[];
  };
  sort?: {
    column: string;
    order: "asc" | "desc";
  };
  filters?: Record<string, unknown>;
  dateRangeColumns?: string[];
  instantRangeColumns?: string[];
  numberRangeColumns?: string[];
  page: number;
  pageSize: number;
};

type PaginatedResult<T> = {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

/** Normalizes a filter value into a trimmed, non-empty list of strings. */
export const toValues = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.map(String)
    : String(value)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);

export const getListSort = (
  requestedColumn: string | undefined,
  requestedOrder: string | undefined,
  allowedColumns: string[],
) => {
  if (!requestedColumn || !allowedColumns.includes(requestedColumn)) return;
  return {
    column: requestedColumn,
    order: (requestedOrder === "desc" ? "desc" : "asc") as "asc" | "desc",
  };
};

export const getListSearch = (
  term: string | undefined,
  columns: readonly string[],
) =>
  term && columns.length > 0
    ? {
        term,
        columns,
      }
    : undefined;

export const getListFilters = (raw: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(raw).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

type ListQueryFilters = {
  search?: {
    term: string;
    columns: readonly string[];
  };
  filters?: Record<string, unknown>;
  dateRangeColumns?: string[];
  instantRangeColumns?: string[];
  numberRangeColumns?: string[];
};

/**
 * Applies search and filters to a query. Shared by the paginated path
 * (`buildListQuery`) and the unbounded path used for exports, so that
 * "all rows" honours the same search/filters as the paginated list.
 */
export function applyListQuery<T>(
  query: any,
  {
    search,
    filters,
    dateRangeColumns,
    instantRangeColumns,
    numberRangeColumns,
  }: ListQueryFilters,
): any {
  let dataQuery = query;

  // Apply search (LIKE across specified columns)
  if (search?.term && search.columns.length > 0) {
    dataQuery = dataQuery.where((eb: any) => {
      const conditions = search.columns.map((col) =>
        eb(col, "like", `%${search.term}%`),
      );
      return eb.or(conditions);
    });
  }

  // Apply filters
  if (filters) {
    for (const [key, value] of Object.entries(filters)) {
      if (value === undefined || value === null || value === "") continue;

      if (instantRangeColumns?.includes(key)) {
        const dates = Array.isArray(value)
          ? value.map(String)
          : String(value).split(",");

        const range = toInstantRange(dates);

        if (range) {
          dataQuery = dataQuery.where((eb: any) =>
            eb.between(key, range[0], range[1]),
          );
        }
        continue;
      }

      if (dateRangeColumns?.includes(key)) {
        const dates = Array.isArray(value)
          ? value.map(String)
          : String(value).split(",");

        const range = toBetweenRange(dates);

        if (range) {
          dataQuery = dataQuery.where((eb: any) =>
            eb.between(key, range[0], range[1]),
          );
        }

        continue;
      }

      if (numberRangeColumns?.includes(key)) {
        const [rawMin, rawMax] = Array.isArray(value)
          ? value.map(String)
          : String(value).split(",");

        const min = rawMin ? Number(rawMin) : undefined;
        const max = rawMax ? Number(rawMax) : undefined;

        if (min === undefined && max === undefined) continue;

        dataQuery = dataQuery.where((eb: any) => {
          const conditions = [];
          if (min !== undefined && Number.isFinite(min)) {
            conditions.push(eb(key, ">=", min));
          }
          if (max !== undefined && Number.isFinite(max)) {
            conditions.push(eb(key, "<=", max));
          }
          return eb.and(conditions);
        });
        continue;
      }

      const values = toValues(value);

      if (values.length > 1) {
        dataQuery = dataQuery.where(key, "in", values);
      } else if (values.length === 1) {
        dataQuery = dataQuery.where(key, "=", values[0]);
      }
    }
  }

  return dataQuery;
}

/**
 * Converts ["2025-01-01", "2025-01-31"] into an inclusive, end-of-day bound
 * pair of datetime strings usable in a `BETWEEN` condition, or undefined when
 * the input isn't a complete date range.
 */
export const toBetweenRange = (
  dates: string[],
): [string, string] | undefined => {
  if (dates.length === 2 && dates[0] && dates[1]) {
    return [
      `${dates[0].slice(0, 10)} 00:00:00`,
      `${dates[1].slice(0, 10)} 23:59:59`,
    ];
  }

  return undefined;
};

/**
 * Parses ["2025-01-01T00:00:00.000Z", "2025-01-31T23:59:59.999Z"] into a
 * pair of Date bounds for timestamp columns. The client converts the picked
 * calendar days into absolute instants in the viewer's timezone, so the range
 * needs no timezone interpretation here.
 */
export const toInstantRange = (
  dates: string[],
): [Date, Date] | undefined => {
  if (dates.length !== 2 || !dates[0] || !dates[1]) return undefined;

  const from = new Date(dates[0]);
  const to = new Date(dates[1]);

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return undefined;
  }

  return [from, to];
};

export async function buildListQuery<T>(
  options: ListQueryOptions<T>,
): Promise<PaginatedResult<T>> {
  const {
    query: baseQuery,
    search,
    sort,
    filters,
    dateRangeColumns,
    instantRangeColumns,
    numberRangeColumns,
    page,
    pageSize,
  } = options;

  const safePage = Math.max(1, page);
  const safePageSize = Math.min(Math.max(1, pageSize), 100);
  const offset = (safePage - 1) * safePageSize;

  const dataQuery = applyListQuery(baseQuery, {
    search,
    filters,
    dateRangeColumns,
    instantRangeColumns,
    numberRangeColumns,
  });

  // Get total count
  const countResult = await dataQuery
    .clearSelect()
    .select(sql<number>`count(*)`.as("total"))
    .executeTakeFirst();

  const countRow = Array.isArray(countResult) ? countResult[0] : countResult;
  const total = Number((countRow as Record<string, unknown>)?.total ?? 0);

  // Apply sorting
  let pagedQuery = dataQuery;
  if (sort?.column) {
    pagedQuery = pagedQuery.orderBy(sort.column, sort.order ?? "asc");
  }

  // Apply pagination
  pagedQuery = pagedQuery.limit(safePageSize).offset(offset);

  const data = await pagedQuery.execute();

  return {
    data: data as T[],
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      total,
      totalPages: Math.ceil(total / safePageSize),
    },
  };
}
