Use to show what changed between two versions of a text: config files, generated code, document revisions, audit logs.

- Just one version: use `CodeBlock`. A list of changed fields in a form or record: use a `Table` with before and after columns.
- Pass the full texts as `oldValue` and `newValue`; the component computes a line diff (`diffLines` is exported for summaries elsewhere). Large files stay responsive: big regions are first aligned on lines unique to both sides, so a huge diff may show a moved block as removed and added. Every changed line is rendered, so diff very large inputs on the server and show a summary.
- Set `oldLabel`/`newLabel` to the file names or versions being compared. When both are the same, the header shows the name once.
- `context` keeps that many unchanged lines around each change (default 3); longer unchanged runs collapse behind a button. Use `Infinity` for short texts where all of it matters.
- Changes are marked with `+`/`−`, a tint and a hidden "Added"/"Removed" prefix; translate them with `addedLabel`, `removedLabel` and `expandLabel`.
- A changed line at the end of a file without a final newline carries the `noNewlineLabel`.
- Unified view only; there is no side-by-side mode.
