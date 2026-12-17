# @pablo-v/diff-viewer

## 0.1.1

### Patch Changes

- ef8dafc: - DiffViewer: huge files no longer freeze the page. Past a few million line comparisons a region is first aligned on lines unique to both sides (patience diff); 30 000 lines with scattered edits go from seconds to milliseconds.
  - Autocomplete and MultiSelect gain `unmatchedMessage`, and DateField `invalidDateMessage`, to translate the new validation messages.

## 0.1.0

### Minor Changes

- 0ae4d1d: Add `DiffViewer`: a unified line diff with old/new line numbers, collapsible runs of unchanged lines, final-newline changes and +/− markers announced to screen readers. The `diffLines` helper is exported for custom renderers and uses linear memory when the edit trace exceeds its budget.

### Patch Changes

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
