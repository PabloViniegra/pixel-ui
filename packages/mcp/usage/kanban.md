Use for work items that move through stages: task boards, hiring pipelines, support queues.

- Few items in a fixed order with no stages: use a sortable list or `Table`. Read-only status overview: a `Table` with `StatusIndicator` is easier to scan.
- Pass columns as data: `{ id, title, items }`. Every item needs a unique `id`; `title` is plain text because it names the column's list and is read out when cards move.
- `getItemLabel` is required: it names each card's move handle ("Move Fix login") and the announcements.
- `onValueChange(columns, { item, from, to })` fires once per completed move, never during a keyboard move in progress. Persist there; revert by passing the previous `value` if the save fails.
- Pointer: drag the card. Keyboard: focus its handle, Space to pick up, arrows to move (sideways follows the reading direction), Space or Enter to drop, Escape to cancel. Each step is announced.
- Touch and drag-free moves: every card has a menu button ("Move options for …") with Move up, Move down and Move to each other column, so no drag is needed (WCAG 2.5.7). It uses `Dropdown`, so import `@pablo-v/menu/style.css` too.
- Keyboard and menu moves apply to the latest `value`: cards that arrive from a realtime feed during a keyboard move are kept. If the moved card or its target column disappears meanwhile, the move is dropped.
- Translate every visible and announced string through `messages`, including `menuLabel`, `moveUp`, `moveDown` and `moveTo`.
- Card content can include links and buttons; keep the handle as the only way to start a keyboard move.
- An empty column shows a dashed drop slot on its own; do not add a placeholder card for it.
