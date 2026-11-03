import type { RowData } from "@tanstack/react-table";
import { useCallback } from "react";
import type { Table } from "@/shared/types/dataTable";
import { applyFilter, multiValue } from "./helpers";

export function useMultiFilterSelection<TData extends RowData>(
  table: Table<TData>,
  id: string,
) {
  const selected = multiValue(table.getColumn(id)?.getFilterValue());

  const toggle = useCallback(
    (value: string, checked: boolean) => {
      const next = checked
        ? [...new Set([...selected, value])]
        : selected.filter((v) => v !== value);

      applyFilter(table, id, next.length > 0 ? next : undefined);
    },
    [selected, table, id],
  );

  return { selected, toggle };
}
