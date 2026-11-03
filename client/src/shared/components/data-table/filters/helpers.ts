import type { RowData } from "@tanstack/react-table";
import { parse } from "date-fns";
import type { Table } from "@/shared/types/dataTable";

export const CLEAR_VALUE = "__all__";

export const DATE_INPUT_FORMAT = "yyyy-MM-dd";
export const DATE_LABEL_FORMAT = "d MMM yyyy";

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function toDate(value: string): Date {
  return parse(value, DATE_INPUT_FORMAT, new Date());
}

export function singleValue(raw: unknown): string {
  if (Array.isArray(raw)) return raw.length > 0 ? String(raw[0]) : "";
  if (raw === undefined || raw === null || raw === "") return "";
  return String(raw);
}

export function multiValue(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string" && raw.length > 0) return raw.split(",");
  return [];
}

export function rangeValue(raw: unknown): [string, string] | undefined {
  const values = multiValue(raw);

  return values.length === 2 &&
    DAY_ONLY.test(values[0]) &&
    DAY_ONLY.test(values[1])
    ? [values[0], values[1]]
    : undefined;
}

export function numberRangeValue(raw: unknown): [string, string] {
  const values = multiValue(raw);

  return [values[0] ?? "", values[1] ?? ""];
}

export function applyFilter<TData extends RowData>(
  table: Table<TData>,
  id: string,
  value: unknown,
) {
  table.getColumn(id)?.setFilterValue(value ?? undefined);

  if (!table.options.manualPagination) {
    table.setPageIndex(0);
  }
}
