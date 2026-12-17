# @pablo-v/react

## 0.10.0

### Minor Changes

- ef8dafc: Fixes from the second audit:

  - Kanban: a keyboard move now applies to the latest `value`, so cards that arrive meanwhile (WebSockets, Realtime, refetches) are no longer lost. Each card gets a menu to move it up, down or to another column without dragging (WCAG 2.5.7); import `@pablo-v/menu/style.css`. Cards moved by pointer or menu briefly highlight where they land.
  - VirtualList: the focused row kept mounted off-screen stays in reading order and follows its item by key when the data is reordered.
  - TreeView: closing a branch that holds focus from outside moves focus to its nearest visible ancestor instead of the page.
  - Carousel: focus inside stops auto-rotation until the user presses play, as WAI-ARIA asks, instead of resuming on blur. Pressing play while focused now resumes it.

- ef8dafc: Form fixes from the second audit:

  - Disabled Autocomplete, MultiSelect, DateField, DateRangePicker, TimeField, PinInput and SegmentedControl no longer submit their value: their hidden inputs are disabled too.
  - `required` now blocks native submission. Autocomplete and MultiSelect check the selection, not leftover search text. DateField, TimeField and PinInput mark their segments or cells as required, and DateField also rejects an impossible date such as 31/02.
  - Autocomplete and MultiSelect keep the label of options selected through `value` or `defaultValue` once a new async search drops them.
  - SegmentedControl gains `disabled` and follows a disabled `Field`.

### Patch Changes

- ef8dafc: - DiffViewer: huge files no longer freeze the page. Past a few million line comparisons a region is first aligned on lines unique to both sides (patience diff); 30 000 lines with scattered edits go from seconds to milliseconds.
  - Autocomplete and MultiSelect gain `unmatchedMessage`, and DateField `invalidDateMessage`, to translate the new validation messages.
- Updated dependencies [ef8dafc]
- Updated dependencies [ef8dafc]
- Updated dependencies [ef8dafc]
  - @pablo-v/kanban@0.2.0
  - @pablo-v/virtual-list@0.1.1
  - @pablo-v/tree-view@0.1.1
  - @pablo-v/carousel@0.1.1
  - @pablo-v/diff-viewer@0.1.1
  - @pablo-v/autocomplete@0.3.1
  - @pablo-v/multi-select@0.3.1
  - @pablo-v/date-field@0.2.1
  - @pablo-v/date-range-picker@0.2.1
  - @pablo-v/time-field@0.2.1
  - @pablo-v/pin-input@0.2.1
  - @pablo-v/toggle@0.3.0

## 0.9.0

### Minor Changes

- 0ae4d1d: Add `Carousel`: scroll-snap slideshow with previous/next buttons, a slide picker, native swipe and keyboard scrolling, optional loop, and optional auto-rotation with a pause control that pauses on hover and focus and respects reduced motion.
- 0ae4d1d: Add `DiffViewer`: a unified line diff with old/new line numbers, collapsible runs of unchanged lines, final-newline changes and +/− markers announced to screen readers. The `diffLines` helper is exported for custom renderers and uses linear memory when the edit trace exceeds its budget.
- 0ae4d1d: Add `Kanban`: a board of columns whose cards move by drag and drop or from the keyboard (pick up, arrows, drop, cancel), with screen reader announcements, drop markers that never shift the layout, and translatable messages.
- 0ae4d1d: Add `RouterProvider`: wrap the app once with your router's `navigate` (Next.js `router.push`, React Router `useNavigate()`) and plain clicks on `Link`, `CardLink`, `BreadcrumbItem`, `NavbarLink`, `NavbarMenuLink`, `SidebarItem` and `Pagination` links navigate client-side. Modified clicks, other origins, new-tab targets and downloads stay with the browser.
- 0ae4d1d: New components. `StatusIndicator`: a status shape plus a visible label, with a distinct shape per tone so state does not rely on colour, optional `pulse` and `live` announcements. `CodeBlock`: read-only code with a copy button, optional title and language, line numbers, `startLine`, highlighted lines and opt-in wrapping.
- 0ae4d1d: New `TreeView`: hierarchical list following the WAI-ARIA tree pattern, with single selection (`value`/`onValueChange`), controllable `expanded` branches, arrow, Home/End and type-ahead navigation, RTL and disabled items. New MCP pattern `data-grid`: a server-driven TanStack Table grid with bulk selection, column visibility, row actions, skeleton loading and retry.
- 0ae4d1d: Add `VirtualList`: renders only the rows in view for lists of thousands of items, with fixed or per-item row heights, positions announced in the whole list, and focus kept when the focused row scrolls away.

### Patch Changes

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
  - @pablo-v/tokens@0.2.7
  - @pablo-v/autocomplete@0.3.0
  - @pablo-v/card@1.2.0
  - @pablo-v/chip@0.1.5
  - @pablo-v/copy-button@0.1.2
  - @pablo-v/toggle@0.2.0
  - @pablo-v/multi-select@0.3.0
  - @pablo-v/command-menu@1.1.2
  - @pablo-v/carousel@0.1.0
  - @pablo-v/avatar@0.1.5
  - @pablo-v/kbd@1.1.0
  - @pablo-v/marquee@0.2.0
  - @pablo-v/timeline@0.1.4
  - @pablo-v/typography@0.1.2
  - @pablo-v/diff-viewer@0.1.0
  - @pablo-v/checkbox@1.1.0
  - @pablo-v/switch@1.1.0
  - @pablo-v/slider@1.1.0
  - @pablo-v/rating@0.2.0
  - @pablo-v/file-upload@0.4.0
  - @pablo-v/radio@1.0.5
  - @pablo-v/pin-input@0.2.0
  - @pablo-v/number-field@0.3.0
  - @pablo-v/time-field@0.2.0
  - @pablo-v/date-field@0.2.0
  - @pablo-v/date-range-picker@0.2.0
  - @pablo-v/color@0.3.0
  - @pablo-v/dialog@1.1.2
  - @pablo-v/drawer@0.2.2
  - @pablo-v/flip-clock@1.0.4
  - @pablo-v/calendar@0.2.0
  - @pablo-v/kanban@0.1.0
  - @pablo-v/menu@1.0.6
  - @pablo-v/navbar@0.1.6
  - @pablo-v/sidebar@0.2.0
  - @pablo-v/pixel-image@1.1.1
  - @pablo-v/progress@1.1.2
  - @pablo-v/date-picker@0.2.0
  - @pablo-v/popover@1.0.5
  - @pablo-v/link@0.1.4
  - @pablo-v/breadcrumb@1.0.3
  - @pablo-v/pagination@0.1.4
  - @pablo-v/skeleton@1.0.4
  - @pablo-v/status-indicator@0.1.0
  - @pablo-v/code-block@0.1.0
  - @pablo-v/tree-view@0.1.0
  - @pablo-v/virtual-list@0.1.0
  - @pablo-v/accordion@1.0.4
  - @pablo-v/alert@0.1.5
  - @pablo-v/alert-dialog@0.1.3
  - @pablo-v/badge@1.0.4
  - @pablo-v/button@1.1.2
  - @pablo-v/collapsible@0.1.3
  - @pablo-v/context-menu@0.2.4
  - @pablo-v/empty-state@0.1.2
  - @pablo-v/field@1.1.5
  - @pablo-v/hover-card@0.1.3
  - @pablo-v/input@1.0.5
  - @pablo-v/layout@0.1.2
  - @pablo-v/loader@1.0.2
  - @pablo-v/mini-chart@1.1.2
  - @pablo-v/password-input@0.1.2
  - @pablo-v/pixel-avatar@1.0.2
  - @pablo-v/pixel-icons@1.3.4
  - @pablo-v/pixel-matrix@0.1.1
  - @pablo-v/pixel-qr@0.1.1
  - @pablo-v/pixel-transition@1.0.2
  - @pablo-v/resizable@0.2.2
  - @pablo-v/scramble-text@1.0.2
  - @pablo-v/scroll-area@0.1.2
  - @pablo-v/search-input@0.1.2
  - @pablo-v/select@1.0.6
  - @pablo-v/separator@1.0.3
  - @pablo-v/stepper@0.2.5
  - @pablo-v/table@1.1.2
  - @pablo-v/tabs@1.0.5
  - @pablo-v/terminal@1.1.3
  - @pablo-v/textarea@1.0.3
  - @pablo-v/toast@1.2.2
  - @pablo-v/toolbar@0.1.3
  - @pablo-v/tooltip@1.0.4

## 0.8.0

### Minor Changes

- 1d7ab0d: Add `PixelMatrix`, a declarative LED matrix with static patterns, brightness levels and frame animation, and `PixelQR`, a dependency-free SVG QR code. `@pablo-v/mini-chart` gains `Heatmap` and `UptimeGrid`, and `PixelImage` gains a `dither` mode (4×4 Bayer, monochrome or accent-tinted). The MCP adds a `two-factor-setup` pattern and an uptime strip and traffic heatmap to `analytics`.

### Patch Changes

- Updated dependencies [ee795bc]
- Updated dependencies [1d7ab0d]
  - @pablo-v/pin-input@0.1.6
  - @pablo-v/pixel-matrix@0.1.0
  - @pablo-v/pixel-qr@0.1.0
  - @pablo-v/mini-chart@1.1.0
  - @pablo-v/pixel-image@1.1.0

## 0.7.1

### Patch Changes

- Updated dependencies [710ce58]
  - @pablo-v/alert@0.1.4
  - @pablo-v/alert-dialog@0.1.2
  - @pablo-v/autocomplete@0.2.4
  - @pablo-v/avatar@0.1.4
  - @pablo-v/badge@1.0.3
  - @pablo-v/button@1.1.1
  - @pablo-v/calendar@0.1.4
  - @pablo-v/card@1.1.2
  - @pablo-v/chip@0.1.4
  - @pablo-v/color@0.2.1
  - @pablo-v/command-menu@1.1.1
  - @pablo-v/context-menu@0.2.3
  - @pablo-v/copy-button@0.1.1
  - @pablo-v/core@0.3.0
  - @pablo-v/date-field@0.1.3
  - @pablo-v/date-picker@0.1.4
  - @pablo-v/date-range-picker@0.1.3
  - @pablo-v/dialog@1.1.1
  - @pablo-v/drawer@0.2.1
  - @pablo-v/field@1.1.4
  - @pablo-v/file-upload@0.3.1
  - @pablo-v/flip-clock@1.0.3
  - @pablo-v/hover-card@0.1.2
  - @pablo-v/layout@0.1.1
  - @pablo-v/link@0.1.3
  - @pablo-v/loader@1.0.1
  - @pablo-v/menu@1.0.5
  - @pablo-v/mini-chart@1.0.3
  - @pablo-v/multi-select@0.2.2
  - @pablo-v/navbar@0.1.5
  - @pablo-v/number-field@0.2.1
  - @pablo-v/pagination@0.1.3
  - @pablo-v/pixel-avatar@1.0.1
  - @pablo-v/pixel-icons@1.3.3
  - @pablo-v/pixel-image@1.0.3
  - @pablo-v/popover@1.0.4
  - @pablo-v/progress@1.1.1
  - @pablo-v/radio@1.0.4
  - @pablo-v/rating@0.1.3
  - @pablo-v/resizable@0.2.1
  - @pablo-v/scramble-text@1.0.1
  - @pablo-v/select@1.0.5
  - @pablo-v/separator@1.0.2
  - @pablo-v/skeleton@1.0.3
  - @pablo-v/slider@1.0.5
  - @pablo-v/stepper@0.2.4
  - @pablo-v/switch@1.0.3
  - @pablo-v/table@1.1.1
  - @pablo-v/tabs@1.0.4
  - @pablo-v/terminal@1.1.2
  - @pablo-v/time-field@0.1.2
  - @pablo-v/timeline@0.1.3
  - @pablo-v/toast@1.2.1
  - @pablo-v/toggle@0.1.6
  - @pablo-v/tokens@0.2.6
  - @pablo-v/toolbar@0.1.2
  - @pablo-v/tooltip@1.0.3
  - @pablo-v/accordion@1.0.3
  - @pablo-v/breadcrumb@1.0.2
  - @pablo-v/checkbox@1.0.4
  - @pablo-v/collapsible@0.1.2
  - @pablo-v/empty-state@0.1.1
  - @pablo-v/input@1.0.4
  - @pablo-v/kbd@1.0.2
  - @pablo-v/marquee@0.1.2
  - @pablo-v/password-input@0.1.1
  - @pablo-v/pin-input@0.1.5
  - @pablo-v/pixel-transition@1.0.1
  - @pablo-v/scroll-area@0.1.1
  - @pablo-v/search-input@0.1.1
  - @pablo-v/sidebar@0.1.2
  - @pablo-v/textarea@1.0.2
  - @pablo-v/typography@0.1.1

## 0.7.0

### Minor Changes

- 9d3187c: Add Stack, Grid and Container layout primitives; Heading, Text and Code typography; EmptyState; CopyButton; Marquee; ButtonGroup in `@pablo-v/button`; and CircularProgress in `@pablo-v/progress`.

### Patch Changes

- Updated dependencies [9d3187c]
  - @pablo-v/layout@0.1.0
  - @pablo-v/typography@0.1.0
  - @pablo-v/empty-state@0.1.0
  - @pablo-v/copy-button@0.1.0
  - @pablo-v/marquee@0.1.0
  - @pablo-v/button@1.1.0
  - @pablo-v/progress@1.1.0

## 0.6.0

### Minor Changes

- 878f832: Add sortable table headers (`sort` and `onSort` on `TableHeader`, with `aria-sort`) and two new components: `SearchInput`, a search field with a clear button, and `PasswordInput`, a password field with a show/hide toggle.

### Patch Changes

- Updated dependencies [878f832]
- Updated dependencies [878f832]
- Updated dependencies [878f832]
- Updated dependencies [878f832]
- Updated dependencies [878f832]
  - @pablo-v/dialog@1.1.0
  - @pablo-v/drawer@0.2.0
  - @pablo-v/number-field@0.2.0
  - @pablo-v/toast@1.2.0
  - @pablo-v/command-menu@1.1.0
  - @pablo-v/file-upload@0.3.0
  - @pablo-v/color@0.2.0
  - @pablo-v/accordion@1.0.2
  - @pablo-v/alert@0.1.3
  - @pablo-v/alert-dialog@0.1.1
  - @pablo-v/autocomplete@0.2.3
  - @pablo-v/avatar@0.1.3
  - @pablo-v/breadcrumb@1.0.1
  - @pablo-v/calendar@0.1.3
  - @pablo-v/chip@0.1.3
  - @pablo-v/collapsible@0.1.1
  - @pablo-v/context-menu@0.2.2
  - @pablo-v/date-field@0.1.2
  - @pablo-v/date-picker@0.1.3
  - @pablo-v/date-range-picker@0.1.2
  - @pablo-v/field@1.1.3
  - @pablo-v/flip-clock@1.0.2
  - @pablo-v/hover-card@0.1.1
  - @pablo-v/menu@1.0.4
  - @pablo-v/multi-select@0.2.1
  - @pablo-v/navbar@0.1.4
  - @pablo-v/pagination@0.1.2
  - @pablo-v/pin-input@0.1.4
  - @pablo-v/pixel-image@1.0.2
  - @pablo-v/popover@1.0.3
  - @pablo-v/radio@1.0.3
  - @pablo-v/rating@0.1.2
  - @pablo-v/sidebar@0.1.1
  - @pablo-v/skeleton@1.0.2
  - @pablo-v/slider@1.0.4
  - @pablo-v/stepper@0.2.3
  - @pablo-v/switch@1.0.2
  - @pablo-v/table@1.1.0
  - @pablo-v/tabs@1.0.3
  - @pablo-v/terminal@1.1.1
  - @pablo-v/time-field@0.1.1
  - @pablo-v/timeline@0.1.2
  - @pablo-v/toggle@0.1.5
  - @pablo-v/tooltip@1.0.2
  - @pablo-v/button@1.0.4
  - @pablo-v/input@1.0.3
  - @pablo-v/search-input@0.1.0
  - @pablo-v/password-input@0.1.0

## 0.5.2

### Patch Changes

- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @pablo-v/menu@1.0.3
  - @pablo-v/pin-input@0.1.3
  - @pablo-v/popover@1.0.2
  - @pablo-v/tabs@1.0.2
  - @pablo-v/autocomplete@0.2.2
  - @pablo-v/command-menu@1.0.2
  - @pablo-v/field@1.1.2
  - @pablo-v/calendar@0.1.2
  - @pablo-v/mini-chart@1.0.2
  - @pablo-v/context-menu@0.2.0
  - @pablo-v/resizable@0.2.0
  - @pablo-v/multi-select@0.2.0
  - @pablo-v/toast@1.1.0
  - @pablo-v/terminal@1.1.0
  - @pablo-v/tokens@0.2.5
  - @pablo-v/core@0.2.2
  - @pablo-v/alert@0.1.2
  - @pablo-v/button@1.0.3
  - @pablo-v/card@1.1.1
  - @pablo-v/checkbox@1.0.2
  - @pablo-v/color@0.1.3
  - @pablo-v/date-picker@0.1.2
  - @pablo-v/date-range-picker@0.1.1
  - @pablo-v/drawer@0.1.1
  - @pablo-v/flip-clock@1.0.1
  - @pablo-v/navbar@0.1.3
  - @pablo-v/pixel-image@1.0.1
  - @pablo-v/progress@1.0.3
  - @pablo-v/radio@1.0.2
  - @pablo-v/slider@1.0.3
  - @pablo-v/stepper@0.2.1
  - @pablo-v/toggle@0.1.3

## 0.5.1

### Patch Changes

- Updated dependencies [805f315]
- Updated dependencies [805f315]
  - @pablo-v/stepper@0.2.0
  - @pablo-v/rating@0.1.1
  - @pablo-v/pin-input@0.1.1
  - @pablo-v/number-field@0.1.1
  - @pablo-v/resizable@0.1.1
  - @pablo-v/file-upload@0.2.0
  - @pablo-v/timeline@0.1.1
  - @pablo-v/toggle@0.1.1

## 0.5.0

### Minor Changes

- 44d2025: Add Drawer, AlertDialog, Toggle/ToggleGroup/SegmentedControl, NumberField, Avatar, Sidebar, FileUpload, PinInput, TimeField/TimePicker, Stepper, ContextMenu, HoverCard, ScrollArea, Collapsible, Timeline, Rating and ResizablePanels, and re-export them from `@pablo-v/react`.

### Patch Changes

- Updated dependencies [e753d57]
- Updated dependencies [44d2025]
  - @pablo-v/pixel-icons@1.3.0
  - @pablo-v/drawer@0.1.0
  - @pablo-v/alert-dialog@0.1.0
  - @pablo-v/toggle@0.1.0
  - @pablo-v/number-field@0.1.0
  - @pablo-v/avatar@0.1.0
  - @pablo-v/sidebar@0.1.0
  - @pablo-v/file-upload@0.1.0
  - @pablo-v/pin-input@0.1.0
  - @pablo-v/time-field@0.1.0
  - @pablo-v/stepper@0.1.0
  - @pablo-v/context-menu@0.1.0
  - @pablo-v/hover-card@0.1.0
  - @pablo-v/scroll-area@0.1.0
  - @pablo-v/collapsible@0.1.0
  - @pablo-v/timeline@0.1.0
  - @pablo-v/rating@0.1.0
  - @pablo-v/resizable@0.1.0

## 0.4.0

### Minor Changes

- bd5c3f5: Add ColorArea, ColorSlider, ColorField, ColorSwatch, ColorSwatchPicker and ColorPicker (`@pablo-v/color`), Pagination, Navbar and Toolbar.

### Patch Changes

- Updated dependencies [bd5c3f5]
- Updated dependencies [bd5c3f5]
  - @pablo-v/autocomplete@0.2.0
  - @pablo-v/multi-select@0.1.2
  - @pablo-v/select@1.0.2
  - @pablo-v/color@0.1.0
  - @pablo-v/pagination@0.1.0
  - @pablo-v/navbar@0.1.0
  - @pablo-v/toolbar@0.1.0

## 0.3.0

### Minor Changes

- 2c3df8b: Add Alert, Autocomplete, Calendar, Chip, DateField, DatePicker, DateRangePicker, Link and MultiSelect. Pixel icons gain `CalendarIcon`; Field exposes `useFieldLabelId()` for controls made of several focusable parts.

### Patch Changes

- Updated dependencies [2c3df8b]
- Updated dependencies [14a3a84]
  - @pablo-v/alert@0.1.0
  - @pablo-v/autocomplete@0.1.0
  - @pablo-v/calendar@0.1.0
  - @pablo-v/chip@0.1.0
  - @pablo-v/date-field@0.1.0
  - @pablo-v/date-picker@0.1.0
  - @pablo-v/date-range-picker@0.1.0
  - @pablo-v/link@0.1.0
  - @pablo-v/multi-select@0.1.0
  - @pablo-v/pixel-icons@1.1.0
  - @pablo-v/field@1.1.0
  - @pablo-v/tokens@0.2.1
  - @pablo-v/button@1.0.1
  - @pablo-v/badge@1.0.1
  - @pablo-v/terminal@1.0.1

## 0.2.0

### Minor Changes

- 546adf4: Add form, overlay, navigation and structure components (input, textarea, checkbox, radio, select, slider, field, dialog, tooltip, popover, menu, toast, tabs, breadcrumb, accordion, table, kbd, skeleton, separator) and signature components (pixel-avatar, pixel-image, pixel-transition, terminal, pixel-icons, command-menu, mini-chart, flip-clock). Interactive components ship with `"use client"` for the Next.js App Router. Tokens add `--pxl-shadow-lg`, `--pxl-overlay`, the decorative `--pxl-shadow-pixel` and `--pxl-clip-notch`, the `pxl-float-in` keyframes and a Tailwind CSS v4 preset at `@pablo-v/tokens/tailwind.css`. Core adds positioning, dismiss, roving-focus, ref-merging and cell helpers; progress and scramble-text reuse them.

### Patch Changes

- Updated dependencies [546adf4]
- Updated dependencies [f52a379]
- Updated dependencies [f52a379]
- Updated dependencies [18d5fc6]
  - @pablo-v/accordion@1.0.0
  - @pablo-v/breadcrumb@1.0.0
  - @pablo-v/checkbox@1.0.0
  - @pablo-v/command-menu@1.0.0
  - @pablo-v/core@0.2.0
  - @pablo-v/dialog@1.0.0
  - @pablo-v/field@1.0.0
  - @pablo-v/flip-clock@1.0.0
  - @pablo-v/input@1.0.0
  - @pablo-v/kbd@1.0.0
  - @pablo-v/menu@1.0.0
  - @pablo-v/mini-chart@1.0.0
  - @pablo-v/pixel-avatar@1.0.0
  - @pablo-v/pixel-icons@1.0.0
  - @pablo-v/pixel-image@1.0.0
  - @pablo-v/pixel-transition@1.0.0
  - @pablo-v/popover@1.0.0
  - @pablo-v/progress@1.0.0
  - @pablo-v/radio@1.0.0
  - @pablo-v/scramble-text@1.0.0
  - @pablo-v/select@1.0.0
  - @pablo-v/separator@1.0.0
  - @pablo-v/skeleton@1.0.0
  - @pablo-v/slider@1.0.0
  - @pablo-v/switch@1.0.0
  - @pablo-v/table@1.0.0
  - @pablo-v/tabs@1.0.0
  - @pablo-v/terminal@1.0.0
  - @pablo-v/textarea@1.0.0
  - @pablo-v/toast@1.0.0
  - @pablo-v/tokens@0.2.0
  - @pablo-v/tooltip@1.0.0
  - @pablo-v/badge@1.0.0
  - @pablo-v/button@1.0.0
  - @pablo-v/card@1.0.0
  - @pablo-v/loader@1.0.0

## 0.1.0

### Minor Changes

- Initial release.
