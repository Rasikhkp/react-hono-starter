import type { DateRange } from "@daypicker/react";
import type { RowData } from "@tanstack/react-table";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import type {
  DateRangeFilterableColumn,
  Table,
} from "@/shared/types/dataTable";
import { FilterPopover } from "./FilterPopover";
import {
  applyFilter,
  DATE_INPUT_FORMAT,
  DATE_LABEL_FORMAT,
  rangeValue,
  toDate,
} from "./helpers";

type Props<TData extends RowData> = {
  table: Table<TData>;
  col: DateRangeFilterableColumn;
  triggerClassName?: string;
};

export function FilterDateRangeControl<TData extends RowData>({
  table,
  col,
  triggerClassName,
}: Props<TData>) {
  const [range, setRange] = useState<DateRange | undefined>(undefined);

  const applied = rangeValue(table.getColumn(col.id)?.getFilterValue());

  const handleOpenChange = (open: boolean) => {
    if (!open) return;

    setRange(
      applied
        ? { from: toDate(applied[0]), to: toDate(applied[1]) }
        : undefined,
    );
  };

  const label = applied
    ? `${format(toDate(applied[0]), DATE_LABEL_FORMAT)} – ${format(
        toDate(applied[1]),
        DATE_LABEL_FORMAT,
      )}`
    : col.label;

  return (
    <FilterPopover
      icon={<CalendarIcon aria-hidden="true" />}
      triggerLabel={label}
      ariaLabel={col.label}
      contentClassName="w-auto p-2"
      triggerClassName={triggerClassName}
      onOpenChange={handleOpenChange}
    >
      {(close) => (
        <>
          <Calendar
            mode="range"
            selected={range}
            onSelect={setRange}
            defaultMonth={range?.from}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={() => {
                applyFilter(table, col.id, undefined);
                close();
              }}
            >
              Clear
            </Button>

            <Button
              onClick={() => {
                if (range?.from && range.to) {
                  applyFilter(table, col.id, [
                    format(range.from, DATE_INPUT_FORMAT),
                    format(range.to, DATE_INPUT_FORMAT),
                  ]);
                }

                close();
              }}
            >
              Apply
            </Button>
          </div>
        </>
      )}
    </FilterPopover>
  );
}
