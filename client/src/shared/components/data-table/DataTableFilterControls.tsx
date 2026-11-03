import type { RowData } from "@tanstack/react-table";
import { Funnel, RotateCcw } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import type { FilterableColumn, Table } from "@/shared/types/dataTable";
import {
  FilterCheckboxControl,
  FilterDateRangeControl,
  FilterMultiSearchControl,
  FilterNumberRangeControl,
  FilterSelectControl,
} from "./filters";
import {
  multiValue,
  numberRangeValue,
  rangeValue,
  singleValue,
} from "./filters/helpers";

type Props<TData extends RowData> = {
  table: Table<TData>;
  filterableColumns: FilterableColumn[];
};

const CHIP_CLASS = "w-full justify-start";

function isFilterActive<TData extends RowData>(
  table: Table<TData>,
  col: FilterableColumn,
): boolean {
  const raw = table.getColumn(col.id)?.getFilterValue();

  switch (col.type) {
    case "select":
    case "radio":
      return singleValue(raw) !== "";
    case "checkbox":
    case "multi-search":
      return multiValue(raw).length > 0;
    case "date-range":
      return rangeValue(raw) !== undefined;
    case "number-range": {
      const [min, max] = numberRangeValue(raw);
      return min !== "" || max !== "";
    }
  }
}

function renderFilterControl<TData extends RowData>(
  table: Table<TData>,
  col: FilterableColumn,
) {
  switch (col.type) {
    case "select":
    case "radio":
      return <FilterSelectControl table={table} col={col} className="w-full" />;
    case "checkbox":
      return <FilterCheckboxControl table={table} col={col} embedded />;
    case "multi-search":
      return <FilterMultiSearchControl table={table} col={col} embedded />;
    case "number-range":
      return (
        <FilterNumberRangeControl
          table={table}
          col={col}
          triggerClassName={CHIP_CLASS}
        />
      );
    case "date-range":
      return (
        <FilterDateRangeControl
          table={table}
          col={col}
          triggerClassName={CHIP_CLASS}
        />
      );
  }
}

export function DataTableFilterControls<TData extends RowData>({
  table,
  filterableColumns,
}: Props<TData>) {
  const activeCount = filterableColumns.filter((col) =>
    isFilterActive(table, col),
  ).length;
  const defaultOpenIds =
    filterableColumns.length < 5
      ? filterableColumns.map((col) => col.id)
      : filterableColumns
          .filter((col) => isFilterActive(table, col))
          .map((col) => col.id);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size="sm" aria-label="Filter table" />
        }
      >
        <Funnel />
        {activeCount > 0 && (
          <div className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
            {activeCount}
          </div>
        )}
      </PopoverTrigger>

      <PopoverContent align="end">
        <PopoverHeader>
          <PopoverTitle>Filter</PopoverTitle>
          <PopoverDescription>
            Refine results by one or more filters.
          </PopoverDescription>
        </PopoverHeader>

        <Accordion multiple defaultValue={defaultOpenIds}>
          {filterableColumns.map((col) => (
            <AccordionItem key={col.id} value={col.id}>
              <AccordionTrigger className="py-2">{col.label}</AccordionTrigger>
              <AccordionContent>
                {renderFilterControl(table, col)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {activeCount > 0 && (
          <Button
            className="shrink-0"
            aria-label="Clear all filters"
            onClick={() => table.resetColumnFilters()}
          >
            <RotateCcw />
            Clear all
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
