import { describe, expect, it } from "vitest";
import {
  multiValue,
  numberRangeValue,
  rangeValue,
  singleValue,
} from "./helpers";

describe("singleValue", () => {
  it("parses single filter values", () => {
    expect(singleValue(["company"])).toBe("company");
    expect(singleValue(["company", "individual"])).toBe("company");
    expect(singleValue("company")).toBe("company");
    expect(singleValue(undefined)).toBe("");
    expect(singleValue(null)).toBe("");
    expect(singleValue("")).toBe("");
  });
});

describe("multiValue", () => {
  it("parses array and csv values", () => {
    expect(multiValue(["a", "b"])).toEqual(["a", "b"]);
    expect(multiValue([1, 2])).toEqual(["1", "2"]);
    expect(multiValue("a,b")).toEqual(["a", "b"]);
    expect(multiValue("")).toEqual([]);
    expect(multiValue(undefined)).toEqual([]);
  });
});

describe("rangeValue", () => {
  it("returns a pair only when both bounds are present", () => {
    expect(rangeValue(["2024-01-01", "2024-12-31"])).toEqual([
      "2024-01-01",
      "2024-12-31",
    ]);
    expect(rangeValue(["2024-01-01"])).toBeUndefined();
    expect(rangeValue(["2024-01-01", ""])).toBeUndefined();
    expect(rangeValue(["not-a-date", "2024-12-31"])).toBeUndefined();
    expect(rangeValue(undefined)).toBeUndefined();
  });
});

describe("numberRangeValue", () => {
  it("always returns a two-tuple with empty fallback", () => {
    expect(numberRangeValue(["1", "10"])).toEqual(["1", "10"]);
    expect(numberRangeValue(["1"])).toEqual(["1", ""]);
    expect(numberRangeValue(undefined)).toEqual(["", ""]);
  });
});
