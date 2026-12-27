# @pablo-v/avatar

## 0.1.6

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.

## 0.1.5

### Patch Changes

- 0ae4d1d: Data display fixes:

  - Avatar initials take whole characters (accents, combining marks, emoji), skip leading quotes and brackets, and use a single character for Chinese, Japanese and Korean names.
  - Kbd: write `Mod`, `Ctrl`, `Alt`, `Shift` and `Meta` in `keys` to show the viewer's platform keys (`Mod` is ⌘ on Apple, Ctrl elsewhere). Symbol keys such as ⌘, ⌥ and ⌫ get a spoken name. New `useKbdPlatform` hook.
  - Marquee shows a pause/play button by default (WCAG 2.2.2), with `defaultPaused`, `onPausedChange`, `pauseLabel`, `playLabel` and `controls={false}` for a custom control. Focus now pauses only while it is on the strip, so the button can resume it. The strip, its focus outline and the edge fade moved to an inner `pxl-marquee__viewport` element.
  - `CardTitle level` sets the heading element (`h2`–`h6`, default `h3`).
  - Timeline wraps long URLs and hashes instead of overflowing narrow screens.
  - `Text truncate` now works on inline elements such as `as="span"`.

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0

## 0.1.4

### Patch Changes

- 710ce58: Accessibility, motion and Next.js audit across the components.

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

- Updated dependencies [710ce58]
  - @pablo-v/core@0.3.0

## 0.1.3

### Patch Changes

- 878f832: Document every component prop with JSDoc so editor hovers, the Storybook controls table and the MCP API reference describe them.

## 0.1.2

### Patch Changes

- Refine component surfaces, spacing, typography and interaction feedback while preserving existing APIs and theme tokens.

## 0.1.1

### Patch Changes

- c3dadea: Strengthen initials contrast and typography, refine presence markers with distinct status shapes and a short transition on status changes, and emphasize group overflow counts. Correct custom SVG fallback sizing and support RTL presence placement.

## 0.1.0

### Minor Changes

- 44d2025: Add Drawer, AlertDialog, Toggle/ToggleGroup/SegmentedControl, NumberField, Avatar, Sidebar, FileUpload, PinInput, TimeField/TimePicker, Stepper, ContextMenu, HoverCard, ScrollArea, Collapsible, Timeline, Rating and ResizablePanels, and re-export them from `@pablo-v/react`.
