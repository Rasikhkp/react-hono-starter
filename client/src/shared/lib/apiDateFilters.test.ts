import { describe, expect, it } from "vitest";
import { toApiSearch } from "./apiDateFilters";

const INSTANT_KEYS = ["createdAt"] as const;

describe("toApiSearch", () => {
  it("converts a date-only range into local day boundaries", () => {
    const out = toApiSearch(
      { createdAt: "2025-01-01,2025-01-31" },
      INSTANT_KEYS,
    );
    const [from, to] = String(out.createdAt).split(",");

    expect(new Date(from).getHours()).toBe(0);
    expect(new Date(from).getMinutes()).toBe(0);
    expect(new Date(from).getDate()).toBe(1);
    expect(new Date(from).getMonth()).toBe(0);

    expect(new Date(to).getHours()).toBe(23);
    expect(new Date(to).getMinutes()).toBe(59);
    expect(new Date(to).getDate()).toBe(31);
    expect(new Date(to).getMonth()).toBe(0);
  });

  it("leaves already-instant values and other params untouched", () => {
    const range = "2024-12-31T17:00:00.000Z,2025-01-31T16:59:59.999Z";

    const out = toApiSearch(
      { createdAt: range, search: "acme", page: 1 },
      INSTANT_KEYS,
    );

    expect(out.createdAt).toBe(range);
    expect(out.search).toBe("acme");
    expect(out.page).toBe(1);
  });

  it("does not convert calendar-date filters", () => {
    const out = toApiSearch(
      { scheduledDate: "2025-01-01,2025-01-31" },
      INSTANT_KEYS,
    );

    expect(out.scheduledDate).toBe("2025-01-01,2025-01-31");
  });
});
