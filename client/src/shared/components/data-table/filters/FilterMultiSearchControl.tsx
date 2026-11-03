import type { RowData } from "@tanstack/react-table";
import { Filter, SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/shared/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
} from "@/shared/components/ui/input-group";
import type {
  SearchMultiSelectFilterableColumn,
  Table,
} from "@/shared/types/dataTable";
import { FilterPopover } from "./FilterPopover";
import { OptionCheckboxList } from "./OptionCheckboxList";
import { useMultiFilterSelection } from "./useMultiFilterSelection";

type Props<TData extends RowData> = {
  table: Table<TData>;
  col: SearchMultiSelectFilterableColumn;
  embedded?: boolean;
};

export function FilterMultiSearchControl<TData extends RowData>({
  table,
  col,
  embedded,
}: Props<TData>) {
  const [query, setQuery] = useState("");
  const { selected, toggle } = useMultiFilterSelection(table, col.id);

  const filteredOptions = useMemo(() => {
    const term = query.trim().toLowerCase();

    if (!term) return col.options;

    return col.options.filter((opt) =>
      String(opt.label).toLowerCase().includes(term),
    );
  }, [col.options, query]);

  const content = (
    <>
      <InputGroup>
        <Input
          unstyled
          placeholder="Search options..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>

      {filteredOptions.length === 0 ? (
        <p className="px-1 py-2 text-sm text-muted-foreground">No results</p>
      ) : (
        <OptionCheckboxList
          colId={col.id}
          options={filteredOptions}
          selected={selected}
          onToggle={toggle}
          className="mt-2 max-h-52"
        />
      )}
    </>
  );

  if (embedded) return content;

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
      contentClassName="w-72"
      headerTitle={col.label}
    >
      <div className="pt-1">{content}</div>
    </FilterPopover>
  );
}
