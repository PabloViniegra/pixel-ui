# @pablo-v/mcp

## 0.5.2

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.

## 0.5.1

### Patch Changes

- ef8dafc: Fixes from the second audit:

  - Kanban: a keyboard move now applies to the latest `value`, so cards that arrive meanwhile (WebSockets, Realtime, refetches) are no longer lost. Each card gets a menu to move it up, down or to another column without dragging (WCAG 2.5.7); import `@pablo-v/menu/style.css`. Cards moved by pointer or menu briefly highlight where they land.
  - VirtualList: the focused row kept mounted off-screen stays in reading order and follows its item by key when the data is reordered.
  - TreeView: closing a branch that holds focus from outside moves focus to its nearest visible ancestor instead of the page.
  - Carousel: focus inside stops auto-rotation until the user presses play, as WAI-ARIA asks, instead of resuming on blur. Pressing play while focused now resumes it.

- ef8dafc: - DiffViewer: huge files no longer freeze the page. Past a few million line comparisons a region is first aligned on lines unique to both sides (patience diff); 30 000 lines with scattered edits go from seconds to milliseconds.
  - Autocomplete and MultiSelect gain `unmatchedMessage`, and DateField `invalidDateMessage`, to translate the new validation messages.
- ef8dafc: Form fixes from the second audit:

  - Disabled Autocomplete, MultiSelect, DateField, DateRangePicker, TimeField, PinInput and SegmentedControl no longer submit their value: their hidden inputs are disabled too.
  - `required` now blocks native submission. Autocomplete and MultiSelect check the selection, not leftover search text. DateField, TimeField and PinInput mark their segments or cells as required, and DateField also rejects an impossible date such as 31/02.
  - Autocomplete and MultiSelect keep the label of options selected through `value` or `defaultValue` once a new async search drops them.
  - SegmentedControl gains `disabled` and follows a disabled `Field`.

## 0.5.0

### Minor Changes

- 0ae4d1d: Add `Carousel`: scroll-snap slideshow with previous/next buttons, a slide picker, native swipe and keyboard scrolling, optional loop, and optional auto-rotation with a pause control that pauses on hover and focus and respects reduced motion.
- 0ae4d1d: Add `DiffViewer`: a unified line diff with old/new line numbers, collapsible runs of unchanged lines, final-newline changes and +/− markers announced to screen readers. The `diffLines` helper is exported for custom renderers and uses linear memory when the edit trace exceeds its budget.
- 0ae4d1d: Add `Kanban`: a board of columns whose cards move by drag and drop or from the keyboard (pick up, arrows, drop, cancel), with screen reader announcements, drop markers that never shift the layout, and translatable messages.
- 0ae4d1d: New components. `StatusIndicator`: a status shape plus a visible label, with a distinct shape per tone so state does not rely on colour, optional `pulse` and `live` announcements. `CodeBlock`: read-only code with a copy button, optional title and language, line numbers, `startLine`, highlighted lines and opt-in wrapping.
- 0ae4d1d: New `TreeView`: hierarchical list following the WAI-ARIA tree pattern, with single selection (`value`/`onValueChange`), controllable `expanded` branches, arrow, Home/End and type-ahead navigation, RTL and disabled items. New MCP pattern `data-grid`: a server-driven TanStack Table grid with bulk selection, column visibility, row actions, skeleton loading and retry.
- 0ae4d1d: Add `VirtualList`: renders only the rows in view for lists of thousands of items, with fixed or per-item row heights, positions announced in the whole list, and focus kept when the focused row scrolls away.

### Patch Changes

- 0ae4d1d: Accessibility fixes found by the new WCAG 2.2 test pipeline:

  - Escape in a nested Dialog, AlertDialog or Drawer now closes only the innermost one. React propagated the `cancel` event to every dialog around it, so the whole stack closed at once.
  - `prefers-reduced-motion` now also stops the fade on dialog backdrops.
  - The Autocomplete and MultiSelect popup now scrolls the listbox itself, so axe recognises it as a combobox popup when it overflows on short screens.
  - Card uses `box-sizing: border-box`, so `width: 100%` or `max-width: 100%` no longer overflows its container by the padding.

- 0ae4d1d: Actions fixes:

  - Removing a chip moves focus to the next chip, or the previous one, instead of dropping it on the page. Truncated labels show the full text on hover.
  - CopyButton falls back to the browser's copy command where the Clipboard API is missing (plain-HTTP pages), and announces repeat copies again.
  - `ToggleGroup disabled` disables every item.

- 0ae4d1d: Autocomplete and MultiSelect: `loading` and `loadingMessage` props for server-side search. While no option is listed, the list shows the loading message instead of `emptyMessage`.
- 0ae4d1d: CommandMenu no longer renders an empty listbox when a search has no results, which axe flagged under `aria-required-children`; the search input reports `aria-expanded="false"` in that state. The FileUpload usage guide now documents how `accept` rules match, why `image/*` admits WEBP and GIF, and each rejection reason.
- 0ae4d1d: Data display fixes:

  - Avatar initials take whole characters (accents, combining marks, emoji), skip leading quotes and brackets, and use a single character for Chinese, Japanese and Korean names.
  - Kbd: write `Mod`, `Ctrl`, `Alt`, `Shift` and `Meta` in `keys` to show the viewer's platform keys (`Mod` is ⌘ on Apple, Ctrl elsewhere). Symbol keys such as ⌘, ⌥ and ⌫ get a spoken name. New `useKbdPlatform` hook.
  - Marquee shows a pause/play button by default (WCAG 2.2.2), with `defaultPaused`, `onPausedChange`, `pauseLabel`, `playLabel` and `controls={false}` for a custom control. Focus now pauses only while it is on the strip, so the button can resume it. The strip, its focus outline and the edge fade moved to an inner `pxl-marquee__viewport` element.
  - `CardTitle level` sets the heading element (`h2`–`h6`, default `h3`).
  - Timeline wraps long URLs and hashes instead of overflowing narrow screens.
  - `Text truncate` now works on inline elements such as `as="span"`.

- 0ae4d1d: Form controls follow one contract for `Field`, native forms and reset.

  - Checkbox, Switch, Slider, Rating, SegmentedControl and FileUpload take the label, error,
    `required` and `disabled` from a surrounding `Field`, and accept `invalid`.
  - Switch submits `value` (default `'on'`) under `name` while on. SegmentedControl submits its
    value under `name`. FileUpload accepts `name` and `required` and keeps the native input in sync
    with the kept files, so `FormData` and Server Actions receive them.
  - Rating accepts `required`.
  - Uncontrolled custom controls return to `defaultValue` when their form is reset, dropping any
    partly typed value. They respect cancelled resets and the owning form, including controls
    associated through `form`.
  - Core: `useFormReset`; `useControllableState` also returns a `reset`; `mergeRefs` runs React 19
    ref cleanups.
  - SegmentedControl no longer loses its sliding indicator when given a `ref`.
  - Dialog, Drawer, FlipClock and ColorSwatch type `size` as `PixelSize` (same values).

- 0ae4d1d: Regional formats, autofill and server search for form controls.

  - NumberField accepts `locale` and `formatOptions`: it shows and reads the locale's separators
    (`1.234,5` in `de-DE`), currency and units. Rounding to the step no longer drifts (2.55 with
    step 0.1 gives 2.6) and steps written as `1e-7` work.
  - PinInput accepts `autoComplete` (`off` for a PIN the user remembers). An autofilled code over a
    filled first cell no longer loses its first character.
  - MultiSelect accepts `inputValue` and `onInputChange` for server search. MultiSelect chips and the
    Autocomplete label survive results that no longer include the chosen options, and both report
    `aria-expanded="false"` while no option is listed.
  - TimeField takes the period from the first letter of the locale's labels too.
  - ColorField no longer truncates pasted text into a different colour; Escape restores the last
    valid one.
  - Calendar and DateField stay Gregorian in locales with another default calendar (`fa-IR`,
    `th-TH`).

- 0ae4d1d: Right-to-left support: floating `align="start"`/`"end"` follows the reading direction, the Switch thumb slides from the right, and close buttons, the sidebar border, current-item markers, menu shortcuts, navbar panels and numeric values use logical properties.
- 0ae4d1d: Add `onValueChange` to every component that reported its value through `onChange(value)`, so
  `onChange` is always the native event. `onChange(value)` still works as a deprecated alias until
  1.0; `onValueChange` wins when both are passed.
- 0ae4d1d: Popover closes when keyboard focus moves past it, so a non-modal panel no longer stays open over content the user tabbed to.
- 0ae4d1d: Add `RouterProvider`: wrap the app once with your router's `navigate` (Next.js `router.push`, React Router `useNavigate()`) and plain clicks on `Link`, `CardLink`, `BreadcrumbItem`, `NavbarLink`, `NavbarMenuLink`, `SidebarItem` and `Pagination` links navigate client-side. Modified clicks, other origins, new-tab targets and downloads stay with the browser.
- 0ae4d1d: Add `SidebarProvider` and `SidebarTrigger`: inside the provider, the sidebar becomes an off-canvas panel below 768px, opened by the trigger and closed by Escape, an outside press, leaving it with Tab or choosing an item. CSS picks the mode, so server-rendered markup does not shift. Without the provider nothing changes.
- 0ae4d1d: Skeleton: each of the `lines` now takes one full line-height, so a text placeholder is as tall as the text it stands for and no longer shifts the layout when the content arrives.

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
