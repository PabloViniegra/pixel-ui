Use for hierarchies people browse and pick one node from: file trees, folders, nested categories, org charts.

- Flat lists: use `Menu` or a `Table`. Site navigation with links: use `Sidebar`. Hide-and-show sections of content: use `Accordion`.
- Pass `items` as data; ids must be unique across the whole tree. Give the tree an `aria-label` (or `aria-labelledby`).
- `value`/`onValueChange` is the selected node (one at a time). `expanded`/`onExpandedChange` lists open branches; control it to persist or to reveal a node from elsewhere. Closing a branch that holds focus moves focus to its nearest visible ancestor.
- Clicking a branch or pressing Enter selects it and toggles it. Arrows move and open, Home/End jump, typing a letter jumps to the next match; non-string labels need `textValue` for that.
- `icon` is decorative. Put what matters (status, count) in the label text.
- `disabled` items stay focusable so they are discoverable, but cannot be selected or opened.
- Load children before opening a branch; there is no built-in lazy loading.
