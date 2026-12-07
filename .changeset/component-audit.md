---
"@pablo-v/alert": patch
"@pablo-v/alert-dialog": patch
"@pablo-v/autocomplete": patch
"@pablo-v/avatar": patch
"@pablo-v/badge": patch
"@pablo-v/button": patch
"@pablo-v/calendar": patch
"@pablo-v/card": patch
"@pablo-v/chip": patch
"@pablo-v/color": patch
"@pablo-v/command-menu": patch
"@pablo-v/context-menu": patch
"@pablo-v/copy-button": patch
"@pablo-v/core": minor
"@pablo-v/date-field": patch
"@pablo-v/date-picker": patch
"@pablo-v/date-range-picker": patch
"@pablo-v/dialog": patch
"@pablo-v/drawer": patch
"@pablo-v/field": patch
"@pablo-v/file-upload": patch
"@pablo-v/flip-clock": patch
"@pablo-v/hover-card": patch
"@pablo-v/layout": patch
"@pablo-v/link": patch
"@pablo-v/loader": patch
"@pablo-v/mcp": patch
"@pablo-v/menu": patch
"@pablo-v/mini-chart": patch
"@pablo-v/multi-select": patch
"@pablo-v/navbar": patch
"@pablo-v/number-field": patch
"@pablo-v/pagination": patch
"@pablo-v/pixel-avatar": patch
"@pablo-v/pixel-icons": patch
"@pablo-v/pixel-image": patch
"@pablo-v/popover": patch
"@pablo-v/progress": patch
"@pablo-v/radio": patch
"@pablo-v/rating": patch
"@pablo-v/resizable": patch
"@pablo-v/scramble-text": patch
"@pablo-v/select": patch
"@pablo-v/separator": patch
"@pablo-v/skeleton": patch
"@pablo-v/slider": patch
"@pablo-v/stepper": patch
"@pablo-v/switch": patch
"@pablo-v/table": patch
"@pablo-v/tabs": patch
"@pablo-v/terminal": patch
"@pablo-v/time-field": patch
"@pablo-v/timeline": patch
"@pablo-v/toast": patch
"@pablo-v/toggle": patch
"@pablo-v/tokens": patch
"@pablo-v/toolbar": patch
"@pablo-v/tooltip": patch
---

Accessibility, motion and Next.js audit across the components.

- Next.js App Router: triggers and children passed from Server Components (lazy elements) are now resolved before cloning, so Dialog, Drawer, AlertDialog, Popover, Tooltip, HoverCard, Dropdown, ContextMenu and CommandMenu triggers work and Popover no longer crashes. `@pablo-v/core` exports `resolveElement` and `useLocale`.
- Calendar, DateField, TimeField and the pickers render with `en-US` on the server and switch to the browser locale after hydration, removing hydration mismatches; today is marked only on the client.
- Dialog, Drawer, AlertDialog and CommandMenu keep their Escape and backdrop handling when you pass your own `onKeyDown`, `onClick` or `onPointerDown`.
- Forced-colours support for selection, progress, slider, toggles, calendar and overlays; hover motion is gated to fine pointers; reduced motion holds static frames for loaders and progress.
- PixelAvatar now uses its own `pxl-pixel-avatar` class instead of sharing `pxl-avatar` with Avatar.
- Right-to-left layouts: arrow keys in Tabs, Toolbar, ToggleGroup, SegmentedControl, Navbar, ColorSwatchPicker, Calendar, date and time segments and Resizable (including dragging) follow the reading direction. `@pablo-v/core` exports `isRtl` and `nextIndex` takes an `rtl` argument.
- Listbox (Autocomplete, MultiSelect) animates out before unmounting, and its live region is mounted up front so the first "no results" message is announced.
- A Table that overflows its container becomes a focusable region named by its caption, so it can be scrolled with the keyboard.
- Toaster keeps its pause-on-hover and focus handling when you pass your own pointer or focus handlers.
- HoverCard no longer closes while hovered when focus inside it moves to plain text or another window.
- AvatarGroup overlaps and rings PixelAvatar children like Avatar.
- FlipClock sizes derive from the type scale (and follow the root font size), flip over `dur-slow` and shade with opacity instead of animating `filter`; it now has forced-colours support.
- Calendar resolves the first day of the week from a CLDR table when the engine lacks week info, so server and client render the same grid.
- New `--pxl-dur-loop-fast`, `--pxl-dur-loop` and `--pxl-dur-loop-slow` tokens (and `duration.loop*` in JS) drive the loaders, progress, skeleton, badge and button loops.
- Tailwind CSS v4: import the stylesheets with `layer(components)` so utilities can override component styles.
