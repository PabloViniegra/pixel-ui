# @pablo-v/navbar

## 0.1.6

### Patch Changes

- 0ae4d1d: Right-to-left support: floating `align="start"`/`"end"` follows the reading direction, the Switch thumb slides from the right, and close buttons, the sidebar border, current-item markers, menu shortcuts, navbar panels and numeric values use logical properties.
- 0ae4d1d: Add `RouterProvider`: wrap the app once with your router's `navigate` (Next.js `router.push`, React Router `useNavigate()`) and plain clicks on `Link`, `CardLink`, `BreadcrumbItem`, `NavbarLink`, `NavbarMenuLink`, `SidebarItem` and `Pagination` links navigate client-side. Modified clicks, other origins, new-tab targets and downloads stay with the browser.
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
  - @pablo-v/pixel-icons@1.3.4

## 0.1.5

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
  - @pablo-v/pixel-icons@1.3.3

## 0.1.4

### Patch Changes

- 878f832: Document every component prop with JSDoc so editor hovers, the Storybook controls table and the MCP API reference describe them.

## 0.1.3

### Patch Changes

- Improve small screens, touch and rendering cost: floating panels stay within the viewport and above the on-screen keyboard, Alert and Stepper adapt to their container width and now fill it, rows wrap instead of overflowing, touch targets grow on coarse pointers, hover effects only apply on devices that hover, safe-area insets are respected, and list rows and animations re-render less.
- Updated dependencies
  - @pablo-v/core@0.2.2

## 0.1.2

### Patch Changes

- 1b8a9f9: Overlays animate out as well as in. Dialog transitions in and out; Popover, Menu, DatePicker and the Navbar dropdown fade out before unmounting; dismissed toasts collapse so the stack closes up. Floating panels scale from the point facing their anchor, and a tooltip shown right after another skips its delay and animation. Colour previews keep their colours in forced-colours mode.
- Updated dependencies [1b8a9f9]
  - @pablo-v/core@0.2.1

## 0.1.1

### Patch Changes

- 3ebf115: Apply the second design audit: unlit progress and slider cells use `gray-300` so lit and unlit cells stay above 3:1; small and large inputs and selects get 16px text on touch screens; colour hairlines use `fg` instead of black, ColorSlider matches Slider measurements and the selected swatch keeps its ring under focus and forced colours; the current page in Pagination and the Navbar menu uses neutral marks; Toolbar spacing snaps to the 4px grid. Adds the `--pxl-thumb-ring` token.

## 0.1.0

### Minor Changes

- bd5c3f5: Add ColorArea, ColorSlider, ColorField, ColorSwatch, ColorSwatchPicker and ColorPicker (`@pablo-v/color`), Pagination, Navbar and Toolbar.
