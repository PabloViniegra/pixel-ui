# @pablo-v/sidebar

## 0.2.1

### Patch Changes

- ea35ec8: Sharper, more consistent visuals across the library. CodeBlock, DiffViewer, Kanban, TreeView and Carousel now share the PixelUI frame and mark state with a single accent cell instead of a side bar. DiffViewer sums up the change in five cells and shows identical labels once. Carousel fills the current indicator during autoplay. Kanban columns share one height and show a drop slot when empty. Buttons swap the shine sweep for a dither on hover. Secondary buttons, chips and toggles have visible edges in dark mode, invalid Radio, Rating and Slider states read as errors, and Breadcrumb separators no longer start a wrapped line.

## 0.2.0

### Minor Changes

- 0ae4d1d: Add `SidebarProvider` and `SidebarTrigger`: inside the provider, the sidebar becomes an off-canvas panel below 768px, opened by the trigger and closed by Escape, an outside press, leaving it with Tab or choosing an item. CSS picks the mode, so server-rendered markup does not shift. Without the provider nothing changes.

### Patch Changes

- 0ae4d1d: Right-to-left support: floating `align="start"`/`"end"` follows the reading direction, the Switch thumb slides from the right, and close buttons, the sidebar border, current-item markers, menu shortcuts, navbar panels and numeric values use logical properties.
- 0ae4d1d: Add `RouterProvider`: wrap the app once with your router's `navigate` (Next.js `router.push`, React Router `useNavigate()`) and plain clicks on `Link`, `CardLink`, `BreadcrumbItem`, `NavbarLink`, `NavbarMenuLink`, `SidebarItem` and `Pagination` links navigate client-side. Modified clicks, other origins, new-tab targets and downloads stay with the browser.
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
- Updated dependencies [0ae4d1d]
  - @pablo-v/core@0.4.0
  - @pablo-v/pixel-icons@1.3.4

## 0.1.2

### Patch Changes

- Updated dependencies [710ce58]
  - @pablo-v/core@0.3.0
  - @pablo-v/pixel-icons@1.3.3

## 0.1.1

### Patch Changes

- 878f832: Document every component prop with JSDoc so editor hovers, the Storybook controls table and the MCP API reference describe them.

## 0.1.0

### Minor Changes

- 44d2025: Add Drawer, AlertDialog, Toggle/ToggleGroup/SegmentedControl, NumberField, Avatar, Sidebar, FileUpload, PinInput, TimeField/TimePicker, Stepper, ContextMenu, HoverCard, ScrollArea, Collapsible, Timeline, Rating and ResizablePanels, and re-export them from `@pablo-v/react`.

### Patch Changes

- Updated dependencies [e753d57]
  - @pablo-v/pixel-icons@1.3.0
