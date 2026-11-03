import type { RowData } from "@tanstack/react-table";
import { Filter } from "lucide-react";
import type { CheckboxFilterableColumn, Table } from "@/shared/types/dataTable";
import { FilterPopover } from "./FilterPopover";
import { OptionCheckboxList } from "./OptionCheckboxList";
import { useMultiFilterSelection } from "./useMultiFilterSelection";

type Props<TData extends RowData> = {
  table: Table<TData>;
  col: CheckboxFilterableColumn;
  embedded?: boolean;
};

export function FilterCheckboxControl<TData extends RowData>({
  table,
  col,
  embedded,
}: Props<TData>) {
  const { selected, toggle } = useMultiFilterSelection(table, col.id);

  const options = (
    <OptionCheckboxList
      colId={col.id}
      options={col.options}
      selected={selected}
      onToggle={toggle}
      className={embedded ? "h-fit" : "pt-1"}
    />
  );

  if (embedded) return options;

  return (
    <FilterPopover
      icon={<Filter aria-hidden="true" />}
      triggerLabel={
        <>
          {col.label}
          {selected.length > 0 && ` (${selected.length})`}
        </>
      }
      ariaLabel={col.label}
      contentClassName="w-56"
      headerTitle={col.label}
    >
      {options}
    </FilterPopover>
  );
}
