# @pablo-v/tree-view

## 0.1.1

### Patch Changes

- ef8dafc: Fixes from the second audit:

  - Kanban: a keyboard move now applies to the latest `value`, so cards that arrive meanwhile (WebSockets, Realtime, refetches) are no longer lost. Each card gets a menu to move it up, down or to another column without dragging (WCAG 2.5.7); import `@pablo-v/menu/style.css`. Cards moved by pointer or menu briefly highlight where they land.
  - VirtualList: the focused row kept mounted off-screen stays in reading order and follows its item by key when the data is reordered.
  - TreeView: closing a branch that holds focus from outside moves focus to its nearest visible ancestor instead of the page.
  - Carousel: focus inside stops auto-rotation until the user presses play, as WAI-ARIA asks, instead of resuming on blur. Pressing play while focused now resumes it.

## 0.1.0

### Minor Changes

- 0ae4d1d: New `TreeView`: hierarchical list following the WAI-ARIA tree pattern, with single selection (`value`/`onValueChange`), controllable `expanded` branches, arrow, Home/End and type-ahead navigation, RTL and disabled items. New MCP pattern `data-grid`: a server-driven TanStack Table grid with bulk selection, column visibility, row actions, skeleton loading and retry.

### Patch Changes

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
  - @pablo-v/pixel-icons@1.3.4
