import type { RowData } from "@tanstack/react-table";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/utils";
import type {
  RadioFilterableColumn,
  SelectFilterableColumn,
  Table,
} from "@/shared/types/dataTable";
import { applyFilter, CLEAR_VALUE, singleValue } from "./helpers";

type Props<TData extends RowData> = {
  table: Table<TData>;
  col: SelectFilterableColumn | RadioFilterableColumn;
  className?: string;
};

export function FilterSelectControl<TData extends RowData>({
  table,
  col,
  className,
}: Props<TData>) {
  const value = singleValue(table.getColumn(col.id)?.getFilterValue());

  return (
    <Select
      value={value || null}
      onValueChange={(next) =>
        applyFilter(
          table,
          col.id,
          next && next !== CLEAR_VALUE ? next : undefined,
        )
      }
    >
      <SelectTrigger
        aria-label={col.label}
        className={cn("cursor-pointer", className)}
      >
        <SelectValue>
          {(selected) => {
            if (!selected) return `All ${col.label}`;

            const match = col.options.find(
              (opt) => String(opt.value) === String(selected),
            );

            return match?.label ?? String(selected);
          }}
        </SelectValue>
      </SelectTrigger>

      <SelectPopup>
        <SelectItem value={CLEAR_VALUE}>All {col.label}</SelectItem>

        {col.options.map((opt) => (
          <SelectItem key={opt.value} value={String(opt.value)}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
