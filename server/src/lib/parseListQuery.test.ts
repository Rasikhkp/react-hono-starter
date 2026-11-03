import { describe, expect, test } from "bun:test";
import { parseListQuery } from "./parseListQuery";

describe("parseListQuery", () => {
  test("separates pagination, search, sort, and filters", () => {
    const params = parseListQuery({
      page: "2",
      pageSize: "25",
      search: "acme",
      sort: "name",
      order: "asc",
      isActive: "1",
      createdAt: "2025-01-01,2025-01-31",
    });

    expect(params).toEqual({
      page: 2,
      pageSize: 25,
      search: "acme",
      sort: "name",
      order: "asc",
      filters: {
        isActive: "1",
        createdAt: "2025-01-01,2025-01-31",
      },
    });
  });

  test("defaults invalid pagination values and drops empty filters", () => {
    const params = parseListQuery({ page: "abc", pageSize: "0", role: "" });

    expect(params.page).toBe(1);
    expect(params.pageSize).toBe(10);
    expect(params.filters).toEqual({});
  });

  test("rejects an invalid order", () => {
    expect(() => parseListQuery({ order: "sideways" })).toThrow();
  });
});
