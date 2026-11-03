import { describe, expect, test } from "bun:test";
import {
  getListFilters,
  getListSearch,
  getListSort,
  toBetweenRange,
  toInstantRange,
  toValues,
} from "./listQuery";

describe("listQuery helpers", () => {
  test("normalizes comma-separated filter values", () => {
    expect(toValues("a, b, ,c")).toEqual(["a", "b", "c"]);
    expect(toValues(["1", "0"])).toEqual(["1", "0"]);
  });

  test("drops empty filter values", () => {
    expect(getListFilters({ type: "company", notes: "", active: "0" })).toEqual(
      { type: "company", active: "0" },
    );
  });

  test("rejects a sort column that is not allowed", () => {
    expect(getListSort("related_table.name", "desc", ["name"])).toBeUndefined();
    expect(getListSort("name", "asc", ["name"])).toEqual({
      column: "name",
      order: "asc",
    });
  });

  test("builds a search term only when columns are available", () => {
    expect(getListSearch("acme", ["name", "email"])).toEqual({
      term: "acme",
      columns: ["name", "email"],
    });
    expect(getListSearch("acme", [])).toBeUndefined();
    expect(getListSearch(undefined, ["name"])).toBeUndefined();
  });

  test("builds inclusive end-of-day date bounds", () => {
    expect(toBetweenRange(["2025-01-01", "2025-01-31"])).toEqual([
      "2025-01-01 00:00:00",
      "2025-01-31 23:59:59",
    ]);
    expect(toBetweenRange(["2025-01-01"])).toBeUndefined();
  });

  test("parses absolute instant bounds", () => {
    const range = toInstantRange([
      "2024-12-31T17:00:00.000Z",
      "2025-01-31T16:59:59.999Z",
    ]);

    expect(range?.[0].toISOString()).toBe("2024-12-31T17:00:00.000Z");
    expect(range?.[1].toISOString()).toBe("2025-01-31T16:59:59.999Z");
  });

  test("returns undefined for invalid instant bounds", () => {
    expect(toInstantRange(["not-a-date", "2025-01-31"])).toBeUndefined();
    expect(toInstantRange(["2025-01-01"])).toBeUndefined();
  });
});
