# Data grid with server data

A members grid whose server sorts, searches and paginates: TanStack Table in manual mode over the `Table` parts, with bulk selection, a column visibility `Popover`, per-row `Dropdown` actions, skeleton rows on first load and a retryable error.

- Set `manualSorting` and `manualPagination` with `rowCount` from the response, register no client row models, and control `sorting` and `pagination`. Keep the search in your own state; fetch whenever any of them changes.
- Reset to the first page when the sort or search changes. Debounce the search if each request is costly.
- Abort the previous request in the effect cleanup and ignore its result, so a slow, older response never replaces a newer one.
- Pass `getRowId` so selection follows the records across pages. Bulk actions act on those ids and appear only while something is selected; the header checkbox selects the current page.
- First load: `Skeleton` rows, as many as the page size, spanning the visible columns. Later loads keep the current rows and set `aria-busy` on the `Table`, so the layout does not jump.
- Announce the count, the loading state and the selection in one `aria-live="polite"` line.
- Columns that identify the row (name), the selection and the actions column cannot be hidden (`enableHiding: false`). Span empty and loading rows across `getVisibleLeafColumns().length`.
- Row actions: an icon-only `Button` named after the row ("Actions for Ada Lovelace") opening a `Dropdown`; destructive items use `tone="danger"`, after a `MenuSeparator`.
- Show state with `StatusIndicator`, so it does not rely on colour.
