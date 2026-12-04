import { describe, expect, test } from "vitest";
import { safeInternalRedirect } from "./safeRedirect";

describe("safeInternalRedirect", () => {
  test("allows an internal admin path", () => {
    expect(safeInternalRedirect("/admin/users")).toBe("/admin/users");
  });

  test("rejects protocol-relative and external URLs", () => {
    expect(safeInternalRedirect("//evil.com")).toBeUndefined();
    expect(safeInternalRedirect("https://evil.com")).toBeUndefined();
  });

  test("rejects sign-in loops", () => {
    expect(safeInternalRedirect("/sign-in")).toBeUndefined();
    expect(safeInternalRedirect("/sign-in?redirect=/admin")).toBeUndefined();
  });
});
