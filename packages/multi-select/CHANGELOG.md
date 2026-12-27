# @pablo-v/multi-select

## 0.3.2

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.
- Updated dependencies [ea35ec8]
  - @pablo-v/chip@0.1.6

## 0.3.1

### Patch Changes

- ef8dafc: - DiffViewer: huge files no longer freeze the page. Past a few million line comparisons a region is first aligned on lines unique to both sides (patience diff); 30 000 lines with scattered edits go from seconds to milliseconds.
  - Autocomplete and MultiSelect gain `unmatchedMessage`, and DateField `invalidDateMessage`, to translate the new validation messages.
- ef8dafc: Form fixes from the second audit:

  - Disabled Autocomplete, MultiSelect, DateField, DateRangePicker, TimeField, PinInput and SegmentedControl no longer submit their value: their hidden inputs are disabled too.
  - `required` now blocks native submission. Autocomplete and MultiSelect check the selection, not leftover search text. DateField, TimeField and PinInput mark their segments or cells as required, and DateField also rejects an impossible date such as 31/02.
  - Autocomplete and MultiSelect keep the label of options selected through `value` or `defaultValue` once a new async search drops them.
  - SegmentedControl gains `disabled` and follows a disabled `Field`.

- Updated dependencies [ef8dafc]
- Updated dependencies [ef8dafc]
  - @pablo-v/autocomplete@0.3.1

## 0.3.0

### Minor Changes

- 0ae4d1d: Autocomplete and MultiSelect: `loading` and `loadingMessage` props for server-side search. While no option is listed, the list shows the loading message instead of `emptyMessage`.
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

- 0ae4d1d: Add `onValueChange` to every component that reported its value through `onChange(value)`, so
  `onChange` is always the native event. `onChange(value)` still works as a deprecated alias until
  1.0; `onValueChange` wins when both are passed.

### Patch Changes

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

- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
  - @pablo-v/autocomplete@0.3.0
  - @pablo-v/chip@0.1.5
  - @pablo-v/field@1.1.5
  - @pablo-v/input@1.0.5
  - @pablo-v/pixel-icons@1.3.4

## 0.2.2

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
  - @pablo-v/autocomplete@0.2.4
  - @pablo-v/chip@0.1.4
  - @pablo-v/core@0.3.0
  - @pablo-v/field@1.1.4
  - @pablo-v/pixel-icons@1.3.3
  - @pablo-v/input@1.0.4

## 0.2.1

### Patch Changes

- 878f832: Document every component prop with JSDoc so editor hovers, the Storybook controls table and the MCP API reference describe them.
- Updated dependencies [878f832]
- Updated dependencies [878f832]
  - @pablo-v/autocomplete@0.2.3
  - @pablo-v/chip@0.1.3
  - @pablo-v/field@1.1.3
  - @pablo-v/input@1.0.3

## 0.2.0

### Minor Changes

- - ContextMenu opens on a touch long press, which iOS needs because it never fires `contextmenu`.
  - Double-clicking a Resizable handle collapses the panel to its minimum and restores its previous size.
  - MultiSelect announces the value removed with Backspace; customise it with `removedMessage`.
  - Toasts with an action no longer dismiss themselves unless a `duration` is given.
  - Terminal accepts `maxLines` to keep only the latest lines, and skips rendering off-screen lines.

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @pablo-v/autocomplete@0.2.2
  - @pablo-v/field@1.1.2
  - @pablo-v/core@0.2.2

## 0.1.2

### Patch Changes

- bd5c3f5: Restyle dropdown lists: Select uses `appearance: base-select` where supported, Listbox highlights the matched text (`highlight` prop, `splitMatch` export) and MultiSelect rows show a checkbox.
- Updated dependencies [bd5c3f5]
  - @pablo-v/autocomplete@0.2.0

## 0.1.1

### Patch Changes

- d0c11f7: Design audit fixes:

  - tokens: add the `--pxl-size-xs/sm/md/lg` control heights (24/32/40/48px) and `--pxl-opacity-disabled`. Components now take their heights and disabled opacity from these tokens.
  - card: add `CardLink`, a stretched link that makes the whole card clickable, and `CardTitle pixel`. Titles are now sans by default. `interactive` is deprecated.
  - input, select, textarea: a single focus ring, with the outline only for keyboard focus; affixes, chevrons, field dots and selection labels no longer turn accent; fields use 16px text on coarse pointers so iOS does not zoom.
  - switch, chip: hit areas of at least 24px, and the switch changes tone on hover when on.
  - link: the resting underline uses a `currentColor` mix that stays visible in dark mode.
  - progress, slider: unlit cells are `gray-400` with a thin border; mini-chart ink uses `fg-muted`.
  - terminal text is 13px; the skeleton sweep and table row hover are more visible in dark mode.

- Updated dependencies [d0c11f7]
  - @pablo-v/autocomplete@0.1.2
  - @pablo-v/chip@0.1.1
  - @pablo-v/field@1.1.1
  - @pablo-v/input@1.0.1

## 0.1.0

### Minor Changes

- 2c3df8b: Add Alert, Autocomplete, Calendar, Chip, DateField, DatePicker, DateRangePicker, Link and MultiSelect. Pixel icons gain `CalendarIcon`; Field exposes `useFieldLabelId()` for controls made of several focusable parts.

### Patch Changes

- Updated dependencies [2c3df8b]
  - @pablo-v/autocomplete@0.1.0
  - @pablo-v/chip@0.1.0
  - @pablo-v/pixel-icons@1.1.0
  - @pablo-v/field@1.1.0
