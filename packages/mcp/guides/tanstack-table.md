# PixelUI Table with TanStack Table

Tested with `@tanstack/react-table` 9. TanStack owns the rows and state; PixelUI's `Table` parts
own the markup, styles and accessibility.

```bash
pnpm add @tanstack/react-table
```

## Mapping

| TanStack                                             | PixelUI                                                 |
| ---------------------------------------------------- | ------------------------------------------------------- |
| `table.getHeaderGroups()` / `group.headers`          | `TableHead` › `TableRow` › `TableHeader`                |
| `table.getRowModel().rows` / `row.getAllCells()`     | `TableBody` › `TableRow` › `TableCell`                  |
| `<table.FlexRender header/cell />`                   | children of `TableHeader` / `TableCell`                 |
| `column.getIsSorted()` (`'asc'`, `'desc'`, `false`)  | `TableHeader sort` (`ascending`, `descending`, `none`)  |
| `column.toggleSorting()`                             | `TableHeader onSort`                                    |
| `row.getIsSelected()`                                | `TableRow selected` plus a `Checkbox` in the first cell |
| `getIsSomeRowsSelected() && !getIsAllRowsSelected()` | header `Checkbox indeterminate`                         |
| `table.setGlobalFilter`                              | `SearchInput onValueChange`                             |
| `state.pagination.pageIndex` (0-based)               | `Pagination page` (1-based): add or subtract 1          |

## Rules

- v9 is explicit about features: register each one in `tableFeatures({...})` with its row model
  and functions (`createSortedRowModel()`, `sortFns`, `filterFns`). `globalFilteringFeature`
  also needs `columnFilteringFeature`. Define `features`, `columns` and the column helper at
  module scope, and keep `data` referentially stable.
- `useTable` re-renders on every state change by default, so read `table.state` in render.
  Control a slice with `state: { sorting }` plus `onSortingChange` only when something outside
  the table needs it, such as the URL.
- Only pass `sort` and `onSort` to headers whose column `getCanSort()`; display columns such as
  the selection checkbox stay plain headers. Numbers sort descending first.
- Give every selection checkbox an `aria-label` naming its row; `selected` on the row is visual
  only. The header checkbox selects all. In v9 `getIsSomeRowsSelected()` stays true when every
  row is selected, so set `indeterminate` only while it is true and `getIsAllRowsSelected()` is not.
- Align numeric columns with `align="end"` and `mono`; name the table with `TableCaption`.
- When filtering leaves no rows, keep the header and render one row whose cell spans every
  column (`colSpan={columns.length}`) with an `EmptyState`. While data loads, fill the body with
  `Skeleton` rows of the same count and height so the table does not jump.
- Server-side data: set `manualSorting`, `manualFiltering` and `manualPagination` with
  `rowCount`, control the state slices, and fetch when they change. The markup stays the same.
- Long lists: use `stickyHeader` with a bounded height, or virtualise the body with
  `@tanstack/react-virtual` while keeping these parts.

## Example

<!-- include: tanstack-table.tsx -->
