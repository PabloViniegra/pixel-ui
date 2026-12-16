Use for work items that move through stages: task boards, hiring pipelines, support queues.

- Few items in a fixed order with no stages: use a sortable list or `Table`. Read-only status overview: a `Table` with `StatusIndicator` is easier to scan.
- Pass columns as data: `{ id, title, items }`. Every item needs a unique `id`; `title` is plain text because it names the column's list and is read out when cards move.
- `getItemLabel` is required: it names each card's move handle ("Move Fix login") and the announcements.
- `onValueChange(columns, { item, from, to })` fires once per completed move, never during a keyboard move in progress. Persist there; revert by passing the previous `value` if the save fails.
- Pointer: drag the card. Keyboard: focus its handle, Space to pick up, arrows to move (sideways follows the reading direction), Space or Enter to drop, Escape to cancel. Each step is announced.
- Touch drag depends on the browser's native drag and drop. For mobile-first boards also offer a "Move to" `Dropdown` inside the card that updates `value`.
- Translate every visible and announced string through `messages`.
- Card content can include links and buttons; keep the handle as the only way to start a keyboard move.
