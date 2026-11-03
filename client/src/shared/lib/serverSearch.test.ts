import type { ColumnFiltersState } from "@tanstack/react-table";
import { describe, expect, test, vi } from "vitest";
import { useServerTableSearch } from "../hooks/useServerTableSearch";
import {
  parseColumnFilters,
  parseTableSearch,
  type TableSearchSchema,
  withoutPagination,
} from "./serverSearch";

describe("date-range filter URL round-trip", () => {
  test("parseColumnFilters splits a date range into two dates", () => {
    const search = {
      page: 1,
      pageSize: 10,
      createdAt: "2025-01-01,2025-01-31",
    } as TableSearchSchema;

    expect(parseColumnFilters(search, ["createdAt"])).toEqual([
      { id: "createdAt", value: ["2025-01-01", "2025-01-31"] },
    ]);
  });

  test("parseTableSearch preserves the createdAt query param", () => {
    const parsed = parseTableSearch({
      page: "1",
      pageSize: "10",
      createdAt: "2025-01-01,2025-01-31",
    });

    expect(parsed.createdAt).toBe("2025-01-01,2025-01-31");
  });

  test("onColumnFiltersChange serializes a date range and resets to page 1", async () => {
    const nav = vi.fn();
    const search = {
      page: 3,
      pageSize: 10,
      sort: "name",
      order: "asc",
    } as TableSearchSchema;

    const handlers = useServerTableSearch(
      search,
      nav as unknown as Parameters<typeof useServerTableSearch>[1],
    );

    handlers.onColumnFiltersChange(
      [{ id: "createdAt", value: ["2025-01-01", "2025-01-31"] }],
      ["createdAt"],
    );

    expect(nav).toHaveBeenCalledWith({
      search: {
        page: 1,
        pageSize: 10,
        sort: "name",
        order: "asc",
        createdAt: "2025-01-01,2025-01-31",
      },
    });
  });

  test("onColumnFiltersChange serializes a function updater for a date range", async () => {
    const nav = vi.fn();
    const search = { page: 2, pageSize: 10 } as TableSearchSchema;

    const handlers = useServerTableSearch(
      search,
      nav as unknown as Parameters<typeof useServerTableSearch>[1],
    );

    handlers.onColumnFiltersChange(
      (current: ColumnFiltersState) => [
        ...current,
        { id: "createdAt", value: ["2025-01-01", "2025-01-31"] },
      ],
      ["createdAt"],
    );

    expect(nav).toHaveBeenCalledWith({
      search: { page: 1, pageSize: 10, createdAt: "2025-01-01,2025-01-31" },
    });
  });

  test("clearing a date range removes the param", async () => {
    const nav = vi.fn();
    const search = {
      page: 1,
      pageSize: 10,
      createdAt: "2025-01-01,2025-01-31",
    } as TableSearchSchema;

    const handlers = useServerTableSearch(
      search,
      nav as unknown as Parameters<typeof useServerTableSearch>[1],
    );

    handlers.onColumnFiltersChange([], ["createdAt"]);

    expect(nav).toHaveBeenCalledWith({
      search: { page: 1, pageSize: 10, createdAt: undefined },
    });
  });
});

describe("withoutPagination", () => {
  test("drops page and pageSize but keeps search, sort and filters", () => {
    const search = {
      page: 2,
      pageSize: 10,
      search: "acme",
      sort: "name",
      order: "asc",
      status: "new,contacted",
    } as TableSearchSchema;

    expect(withoutPagination(search)).toEqual({
      search: "acme",
      sort: "name",
      order: "asc",
      status: "new,contacted",
    });
  });
});
