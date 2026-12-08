# @pablo-v/mcp

## 0.4.1

### Patch Changes

- ee59268: Share the column rendering between `BarChart` and `Sparkline`, and the step buttons in `NumberField`. No behavior change.

## 0.4.0

### Minor Changes

- be1e703: Add `list_patterns` and `get_pattern` with four type-checked screen recipes (sign-in with 2FA, settings, deploy console, analytics), and `react-hook-form` and `tanstack-table` integration guides to `get_guide`.
- 1d7ab0d: Add `PixelMatrix`, a declarative LED matrix with static patterns, brightness levels and frame animation, and `PixelQR`, a dependency-free SVG QR code. `@pablo-v/mini-chart` gains `Heatmap` and `UptimeGrid`, and `PixelImage` gains a `dither` mode (4×4 Bayer, monochrome or accent-tinted). The MCP adds a `two-factor-setup` pattern and an uptime strip and traffic heatmap to `analytics`.

### Patch Changes

- ee795bc: PinInput returns focus to the first empty cell when it is re-enabled after being disabled with focus inside, so a rejected code can be retyped straight away.

## 0.3.2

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

## 0.3.1

### Patch Changes

- af365a4: Make Marquee scroll through its full content before repeating so loops stay seamless.

## 0.3.0

### Minor Changes

- 9d3187c: Add Stack, Grid and Container layout primitives; Heading, Text and Code typography; EmptyState; CopyButton; Marquee; ButtonGroup in `@pablo-v/button`; and CircularProgress in `@pablo-v/progress`.

## 0.2.1

### Patch Changes

- 5c4ac19: List CommandMenu under Overlays instead of Signature.

## 0.2.0

### Minor Changes

- 878f832: Add sortable table headers (`sort` and `onSort` on `TableHeader`, with `aria-sort`) and two new components: `SearchInput`, a search field with a clear button, and `PasswordInput`, a password field with a show/hide toggle.

### Patch Changes

- 878f832: Add props to translate built-in accessible names: `closeLabel` on `Dialog` and `Drawer`, `incrementLabel` and `decrementLabel` on `NumberField`, `dismissLabel` on `Toaster`, `searchLabel` and `listLabel` on `CommandMenu`, `listLabel` and `removeLabel` (a function of the file name) on `FileUpload`, and `saturationLabel`, `brightnessLabel`, `hueLabel`, `alphaLabel`, `hexLabel` and `presetsLabel` on `ColorPicker`. Error toasts now announce their text with `role="alert"`, so screen readers read them immediately.
- 878f832: Document every component prop with JSDoc so editor hovers, the Storybook controls table and the MCP API reference describe them.
- 878f832: Mark `Button` as a client component so `<Button loading>` works inside React Server Components, and regroup the catalogue into Actions, Forms, Feedback, Data display, Layout, Navigation, Overlays and Signature.
- 878f832: Move the square affix button style into `@pablo-v/input` (`.pxl-input__affix-button`) so `DatePicker`, `SearchInput` and `PasswordInput` share one definition. `DatePicker` keeps its `pxl-date-picker__trigger` class for overrides.

## 0.1.2

### Patch Changes

- 3d237b4: Show the check mark and indeterminate dash again: the positioned input was painting over them.

## 0.1.1

### Patch Changes

- Refine component surfaces, spacing, typography and interaction feedback while preserving existing APIs and theme tokens.

## 0.1.0

### Minor Changes

- 4def8d7: Add the PixelUI MCP server: `list_components`, `get_component` and `get_guide` give coding agents the catalogue, each typed API, usage examples and the design rules.
