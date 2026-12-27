# @pablo-v/code-block

## 0.1.1

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.

## 0.1.0

### Minor Changes

- 0ae4d1d: New components. `StatusIndicator`: a status shape plus a visible label, with a distinct shape per tone so state does not rely on colour, optional `pulse` and `live` announcements. `CodeBlock`: read-only code with a copy button, optional title and language, line numbers, `startLine`, highlighted lines and opt-in wrapping.

### Patch Changes

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
  - @pablo-v/copy-button@0.1.2
