# @pablo-v/diff-viewer

## 0.1.2

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.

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
