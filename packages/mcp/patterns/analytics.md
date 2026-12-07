# Analytics dashboard

Stat tiles with `Sparkline` trends above a filterable, sortable, paginated `Table` with an inline `BarChart` per row.

- `Sparkline` and `BarChart` are glanceable summaries; every one needs a `label` that says what is measured and over what period. Pass `format` so the readout carries the unit.
- The table never sorts or pages by itself: derive the visible rows from the filter, sort and page state, and reset to page 1 when the filter or sort changes.
- Numeric columns use `align="end"` and `mono`. Name the table with a `TableCaption`.
- Show an `EmptyState` when the filter matches nothing instead of an empty table.
- For large or server-side data, see the `tanstack-table` guide.
