# @pablo-v/core

## 0.4.0

### Minor Changes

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

- 0ae4d1d: Add `RouterProvider`: wrap the app once with your router's `navigate` (Next.js `router.push`, React Router `useNavigate()`) and plain clicks on `Link`, `CardLink`, `BreadcrumbItem`, `NavbarLink`, `NavbarMenuLink`, `SidebarItem` and `Pagination` links navigate client-side. Modified clicks, other origins, new-tab targets and downloads stay with the browser.

### Patch Changes

- 0ae4d1d: Accessibility fixes found by the new WCAG 2.2 test pipeline:

  - Escape in a nested Dialog, AlertDialog or Drawer now closes only the innermost one. React propagated the `cancel` event to every dialog around it, so the whole stack closed at once.
  - `prefers-reduced-motion` now also stops the fade on dialog backdrops.
  - The Autocomplete and MultiSelect popup now scrolls the listbox itself, so axe recognises it as a combobox popup when it overflows on short screens.
  - Card uses `box-sizing: border-box`, so `width: 100%` or `max-width: 100%` no longer overflows its container by the padding.

- 0ae4d1d: Right-to-left support: floating `align="start"`/`"end"` follows the reading direction, the Switch thumb slides from the right, and close buttons, the sidebar border, current-item markers, menu shortcuts, navbar panels and numeric values use logical properties.

## 0.3.0

### Minor Changes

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

## 0.2.2

### Patch Changes

- Improve small screens, touch and rendering cost: floating panels stay within the viewport and above the on-screen keyboard, Alert and Stepper adapt to their container width and now fill it, rows wrap instead of overflowing, touch targets grow on coarse pointers, hover effects only apply on devices that hover, safe-area insets are respected, and list rows and animations re-render less.

## 0.2.1

### Patch Changes

- 1b8a9f9: Overlays animate out as well as in. Dialog transitions in and out; Popover, Menu, DatePicker and the Navbar dropdown fade out before unmounting; dismissed toasts collapse so the stack closes up. Floating panels scale from the point facing their anchor, and a tooltip shown right after another skips its delay and animation. Colour previews keep their colours in forced-colours mode.

## 0.2.0

### Minor Changes

- 546adf4: Add form, overlay, navigation and structure components (input, textarea, checkbox, radio, select, slider, field, dialog, tooltip, popover, menu, toast, tabs, breadcrumb, accordion, table, kbd, skeleton, separator) and signature components (pixel-avatar, pixel-image, pixel-transition, terminal, pixel-icons, command-menu, mini-chart, flip-clock). Interactive components ship with `"use client"` for the Next.js App Router. Tokens add `--pxl-shadow-lg`, `--pxl-overlay`, the decorative `--pxl-shadow-pixel` and `--pxl-clip-notch`, the `pxl-float-in` keyframes and a Tailwind CSS v4 preset at `@pablo-v/tokens/tailwind.css`. Core adds positioning, dismiss, roving-focus, ref-merging and cell helpers; progress and scramble-text reuse them.

## 0.1.0

### Minor Changes

- Initial release.
