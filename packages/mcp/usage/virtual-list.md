Use for long homogeneous lists (thousands of rows) where rendering every row is slow: logs, activity feeds, big pickers.

- Under a few hundred rows, render a plain list or `Table`; virtualization costs find-in-page and print.
- Give it an `aria-label`. Rows are exposed as list items with their position in the whole list, so screen readers announce "item 4,210 of 10,000".
- `itemSize` is the row height in px, fixed or per item. Rows are not measured: the row content must render at exactly that height, or rows overlap.
- Set the height with `style` or a class; the default caps it at `24rem`. Without a bounded height nothing is virtualized.
- Pass `getKey` when items can be inserted, removed or reordered, so row state follows the item.
- The list is focusable and scrolls with the keyboard. A row that holds focus stays mounted, in reading order, while it is scrolled out of view, and follows its item by key when the data is reordered.
- Not a grid: for sortable columns use the data-grid pattern with pagination.
