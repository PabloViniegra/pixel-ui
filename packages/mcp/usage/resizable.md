Use for app layouts where the user adjusts how space is split: editor and preview, list and detail, a log panel.

- Sizes are percentages of the group. Set `defaultSize` and a sensible `minSize` on each `ResizablePanel` so no panel can collapse to nothing.
- Persist the sizes from `onLayout` and pass them back as each panel's `defaultSize`. Panels read `defaultSize` only on mount, so read the saved sizes before rendering. With server rendering, store them in a cookie and read it on the server; reading `localStorage` after hydration makes the split jump.
- The group needs a defined height (or width) from its parent. Do not use it for page-level responsive layout; use CSS grid.
