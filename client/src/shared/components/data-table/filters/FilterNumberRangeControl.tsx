import type { RowData } from "@tanstack/react-table";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import type {
  NumberRangeFilterableColumn,
  Table,
} from "@/shared/types/dataTable";
import { FilterPopover } from "./FilterPopover";
import { applyFilter, numberRangeValue } from "./helpers";

type Props<TData extends RowData> = {
  table: Table<TData>;
  col: NumberRangeFilterableColumn;
  triggerClassName?: string;
};

export function FilterNumberRangeControl<TData extends RowData>({
  table,
  col,
  triggerClassName,
}: Props<TData>) {
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const applied = numberRangeValue(table.getColumn(col.id)?.getFilterValue());

  const handleOpenChange = (open: boolean) => {
    if (!open) return;

    setMin(applied[0]);
    setMax(applied[1]);
  };

  const appliedLabel =
    applied[0] !== "" || applied[1] !== ""
      ? `${applied[0] || "…"} – ${applied[1] || "…"}`
      : "";

  return (
    <FilterPopover
      icon={<SlidersHorizontal aria-hidden="true" />}
      triggerLabel={
        <>
          {col.label}
          {appliedLabel ? `: ${appliedLabel}` : ""}
        </>
      }
      ariaLabel={col.label}
      contentClassName="w-64"
      headerTitle={col.label}
      triggerClassName={triggerClassName}
      onOpenChange={handleOpenChange}
    >
      {(close) => (
        <>
          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${col.id}-min`} className="font-normal">
                Min
              </Label>
              <Input
                id={`${col.id}-min`}
                type="number"
                min={0}
                step={1}
                value={min}
                onChange={(event) => setMin(event.target.value)}
                placeholder="0"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${col.id}-max`} className="font-normal">
                Max
              </Label>
              <Input
                id={`${col.id}-max`}
                type="number"
                min={0}
                step={1}
                value={max}
                onChange={(event) => setMax(event.target.value)}
                placeholder="∞"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3">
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
                const hasMin = min !== "";
                const hasMax = max !== "";

                if (hasMin || hasMax) {
                  applyFilter(table, col.id, [
                    hasMin ? min : "",
                    hasMax ? max : "",
                  ]);
                } else {
                  applyFilter(table, col.id, undefined);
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
