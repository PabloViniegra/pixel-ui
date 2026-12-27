# @pablo-v/kanban

## 0.2.1

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.

## 0.2.0

### Minor Changes

- ef8dafc: Fixes from the second audit:

  - Kanban: a keyboard move now applies to the latest `value`, so cards that arrive meanwhile (WebSockets, Realtime, refetches) are no longer lost. Each card gets a menu to move it up, down or to another column without dragging (WCAG 2.5.7); import `@pablo-v/menu/style.css`. Cards moved by pointer or menu briefly highlight where they land.
  - VirtualList: the focused row kept mounted off-screen stays in reading order and follows its item by key when the data is reordered.
  - TreeView: closing a branch that holds focus from outside moves focus to its nearest visible ancestor instead of the page.
  - Carousel: focus inside stops auto-rotation until the user presses play, as WAI-ARIA asks, instead of resuming on blur. Pressing play while focused now resumes it.

## 0.1.0

### Minor Changes

- 0ae4d1d: Add `Kanban`: a board of columns whose cards move by drag and drop or from the keyboard (pick up, arrows, drop, cancel), with screen reader announcements, drop markers that never shift the layout, and translatable messages.

### Patch Changes

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
