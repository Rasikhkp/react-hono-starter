// @vitest-environment jsdom

import type { ColumnFiltersState } from "@tanstack/react-table";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ColumnDef } from "@/shared/types/dataTable";
import { useServerTable } from "./useServerTable";

type Row = {
  id: string;
  isActive: number;
};

const columns: ColumnDef<Row>[] = [
  {
    id: "isActive",
    accessorKey: "isActive",
    header: "Active",
  },
];

function setup() {
  const onColumnFiltersChange = vi.fn();
  const { result } = renderHook(() =>
    useServerTable<Row>({
      data: [],
      columns,
      pageCount: 1,
      totalRowCount: 0,
      state: {
        pagination: { pageIndex: 0, pageSize: 10 },
        sorting: [],
        globalFilter: "",
        columnFilters: [],
      },
      onPaginationChange: vi.fn(),
      onSortingChange: vi.fn(),
      onGlobalFilterChange: vi.fn(),
      onColumnFiltersChange,
    }),
  );

  return { result, onColumnFiltersChange };
}

describe("useServerTable", () => {
  it("routes column filter changes through the external handler", () => {
    const { result, onColumnFiltersChange } = setup();

    act(() => {
      result.current.getColumn("isActive")?.setFilterValue(["1"]);
    });

    expect(onColumnFiltersChange).toHaveBeenCalledTimes(1);

    const updater = onColumnFiltersChange.mock.calls[0][0] as (
      current: ColumnFiltersState,
    ) => ColumnFiltersState;

    expect(updater([])).toEqual([{ id: "isActive", value: ["1"] }]);
  });

  it("clears column filters through the external handler", () => {
    const { result, onColumnFiltersChange } = setup();

    act(() => {
      result.current.resetColumnFilters();
    });

    expect(onColumnFiltersChange).toHaveBeenCalledTimes(1);

    const updater = onColumnFiltersChange.mock.calls[0][0] as (
      current: ColumnFiltersState,
    ) => ColumnFiltersState;

    expect(updater([{ id: "isActive", value: ["1"] }])).toEqual([]);
  });
});
