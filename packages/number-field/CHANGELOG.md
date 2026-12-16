# @pablo-v/number-field

## 0.3.0

### Minor Changes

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
  - @pablo-v/core@0.4.0
  - @pablo-v/field@1.1.5
  - @pablo-v/input@1.0.5
  - @pablo-v/pixel-icons@1.3.4

## 0.2.2

### Patch Changes

- ee59268: Share the column rendering between `BarChart` and `Sparkline`, and the step buttons in `NumberField`. No behavior change.

## 0.2.1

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
  - @pablo-v/field@1.1.4
  - @pablo-v/pixel-icons@1.3.3
  - @pablo-v/input@1.0.4

## 0.2.0

### Minor Changes

- 878f832: Add props to translate built-in accessible names: `closeLabel` on `Dialog` and `Drawer`, `incrementLabel` and `decrementLabel` on `NumberField`, `dismissLabel` on `Toaster`, `searchLabel` and `listLabel` on `CommandMenu`, `listLabel` and `removeLabel` (a function of the file name) on `FileUpload`, and `saturationLabel`, `brightnessLabel`, `hueLabel`, `alphaLabel`, `hexLabel` and `presetsLabel` on `ColorPicker`. Error toasts now announce their text with `role="alert"`, so screen readers read them immediately.

### Patch Changes

- Updated dependencies [878f832]
- Updated dependencies [878f832]
  - @pablo-v/field@1.1.3
  - @pablo-v/input@1.0.3

## 0.1.2

### Patch Changes

- Respect fractional number bounds after rounding, preserve PIN cell positions during deletion, and keep segmented controls keyboard accessible when the selected option is disabled.

## 0.1.1

### Patch Changes

- 805f315: Stepper connectors wipe in as a step completes, the new check pops in, and horizontal steppers keep only the current label on narrow screens. The chosen Rating star and masked PinInput digits pop in, NumberField buttons tint toward the accent while pressed, Resizable handles get a wider hit area, and FileUpload animates its icon while a file is dragged over.

## 0.1.0

### Minor Changes

- 44d2025: Add Drawer, AlertDialog, Toggle/ToggleGroup/SegmentedControl, NumberField, Avatar, Sidebar, FileUpload, PinInput, TimeField/TimePicker, Stepper, ContextMenu, HoverCard, ScrollArea, Collapsible, Timeline, Rating and ResizablePanels, and re-export them from `@pablo-v/react`.

### Patch Changes

- Updated dependencies [e753d57]
  - @pablo-v/pixel-icons@1.3.0
