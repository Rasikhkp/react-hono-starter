import type { RankingInfo } from "@tanstack/match-sorter-utils";
import {
  columnFilteringFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  type FilterFn,
  filterFn_arrIncludes,
  filterFn_equals,
  filterFn_includesString,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_weakEquals,
  globalFilteringFeature,
  metaHelper,
  type RowData,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  type TableFeatures,
  tableFeatures,
} from "@tanstack/react-table";
import { fuzzyFilter } from "./fuzzyFilter";

const manualFilter: FilterFn<TableFeatures, RowData> = () => true;

export const tableFeatureSet = tableFeatures({
  columnFilteringFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    fuzzy: fuzzyFilter,
    manual: manualFilter,
    includesString: filterFn_includesString,
    inNumberRange: filterFn_inNumberRange,
    arrIncludes: filterFn_arrIncludes,
    equals: filterFn_equals,
    inDateRange: filterFn_inDateRange,
    weakEquals: filterFn_weakEquals,
  },
  filterMeta: metaHelper<{ itemRank?: RankingInfo }>(),
});

export type AppTableFeatures = typeof tableFeatureSet;
