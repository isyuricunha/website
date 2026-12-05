import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnVisibilityFeature,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures
} from '@tanstack/react-table'

// Shared feature set for every data table on the site. v9 requires each table
// to declare its features up front; registering them once keeps table
// construction stable and gives column definitions one reusable type. The
// built-in filter and sort registries stay registered so `filterFn: 'auto'`
// and `sortFn: 'auto'` resolve exactly like they did in v8.
//
// This module is exported through the `@isyuricunha/ui/data-table-features`
// subpath instead of the package root: the docs site spreads every root
// export into its MDX component map, and non-component values must stay out.
export const dataTableFeatures = tableFeatures({
  columnFacetingFeature,
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  facetedUniqueValues: createFacetedUniqueValues(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns,
  sortFns
})

export type DataTableFeatures = typeof dataTableFeatures
