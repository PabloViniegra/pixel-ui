---
"@pablo-v/kanban": minor
"@pablo-v/virtual-list": patch
"@pablo-v/tree-view": patch
"@pablo-v/carousel": patch
"@pablo-v/react": minor
"@pablo-v/mcp": patch
---

Fixes from the second audit:

- Kanban: a keyboard move now applies to the latest `value`, so cards that arrive meanwhile (WebSockets, Realtime, refetches) are no longer lost. Each card gets a menu to move it up, down or to another column without dragging (WCAG 2.5.7); import `@pablo-v/menu/style.css`. Cards moved by pointer or menu briefly highlight where they land.
- VirtualList: the focused row kept mounted off-screen stays in reading order and follows its item by key when the data is reordered.
- TreeView: closing a branch that holds focus from outside moves focus to its nearest visible ancestor instead of the page.
- Carousel: focus inside stops auto-rotation until the user presses play, as WAI-ARIA asks, instead of resuming on blur. Pressing play while focused now resumes it.
