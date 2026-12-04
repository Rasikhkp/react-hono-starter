import { describe, expect, test } from "bun:test";
import { normalizeEmail } from "./email";

describe("normalizeEmail", () => {
  test("trims and lowercases", () => {
    expect(normalizeEmail("  Admin@Example.COM ")).toBe("admin@example.com");
  });

  test("leaves an already-normalized email unchanged", () => {
    expect(normalizeEmail("issuer@example.com")).toBe("issuer@example.com");
  });
});
