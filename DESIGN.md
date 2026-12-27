---
version: alpha
name: PixelUI
description: Minimal React component library with greyscale surfaces, one blue accent and pixel details used as a signature, not as the whole surface.
colors:
  primary: "#0070f3"
  bg: "#ffffff"
  bg-subtle: "#fafafa"
  fg: "#0a0a0a"
  fg-muted: "#666666"
  gray-100: "#f2f2f2"
  gray-200: "#ebebeb"
  gray-300: "#e0e0e0"
  gray-400: "#c9c9c9"
  gray-500: "#a8a8a8"
  gray-600: "#8f8f8f"
  gray-700: "#666666"
  gray-800: "#4d4d4d"
  gray-900: "#171717"
  accent: "#0070f3"
  accent-fg: "#ffffff"
  accent-subtle: "#e9f2ff"
  accent-text: "#0060d1"
  success: "#08863a"
  success-subtle: "#e6f6ec"
  warning: "#b45309"
  warning-subtle: "#fff4e0"
  danger: "#e5001f"
  danger-fg: "#ffffff"
  danger-subtle: "#ffebee"
  border: "#e0e0e0"
  border-strong: "#171717"
typography:
  display:
    fontFamily: Geist Pixel Square
    fontSize: 32px
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: 0em
  title:
    fontFamily: Geist Pixel Square
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: 0.01em
  heading:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-md:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0em
  label-sm:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.01em
  numeric:
    fontFamily: Geist Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1
rounded:
  xs: 2px
  sm: 4px
  md: 6px
  lg: 12px
  full: 9999px
spacing:
  unit: 4px
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-6: 24px
  space-8: 32px
sizes:
  xs: 24px
  sm: 32px
  md: 40px
  lg: 48px
opacity:
  disabled: 0.45
components:
  button-primary:
    backgroundColor: "{colors.fg}"
    textColor: "{colors.bg}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 16px
  button-secondary:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
    padding: 16px
  button-ghost:
    textColor: "{colors.fg}"
    rounded: "{rounded.md}"
  button-ghost-hover:
    backgroundColor: "{colors.gray-100}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.danger-fg}"
    rounded: "{rounded.md}"
  button-sm:
    typography: "{typography.label-sm}"
    height: 32px
    padding: 12px
  button-lg:
    height: 48px
    padding: 24px
  badge:
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    height: 24px
    padding: 8px
  badge-accent-subtle:
    backgroundColor: "{colors.accent-subtle}"
    textColor: "{colors.accent-text}"
  switch-track:
    backgroundColor: "{colors.gray-600}"
    rounded: "{rounded.full}"
    width: 44px
    height: 24px
  switch-track-on:
    backgroundColor: "{colors.accent}"
  switch-thumb:
    backgroundColor: "#ffffff"
    rounded: "{rounded.full}"
    size: 16px
  progress-cell:
    backgroundColor: "{colors.gray-300}"
    borderColor: "{colors.gray-500}"
    rounded: "{rounded.xs}"
    height: 12px
  progress-cell-lit:
    backgroundColor: "{colors.accent}"
  progress-value:
    typography: "{typography.numeric}"
    textColor: "{colors.fg}"
  loader-cell:
    rounded: "{rounded.xs}"
    size: 6px
  card:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.fg}"
    rounded: "{rounded.lg}"
    padding: 24px
  card-title:
    typography: "{typography.heading}"
  card-title-pixel:
    typography: "{typography.title}"
  card-description:
    typography: "{typography.body-sm}"
    textColor: "{colors.fg-muted}"
---

# PixelUI

## Overview

PixelUI is a set of independently versioned React components with a Vercel-like restraint: greyscale surfaces, a single blue accent and generous whitespace. The pixel identity is a **signature, not a texture**. Pixels appear where they carry meaning — display type, segmented progress, the 3×3 loader, decoding text — while every surface, edge, shadow and transition is smooth and quiet. Components should read as calm, precise product UI first, and reveal their 8-bit character in small, deliberate moments.

## Colors

The palette is neutral-first. Greys build every surface and border; colour is reserved for meaning.

- **Accent (`accent`, also `primary`):** the only brand colour. Use it for the "on" state of controls, lit progress, focus rings and a single highlighted element per view. Never as a large fill behind text other than `accent-fg`. Accent-coloured text on `accent-subtle` uses `accent-text`, which keeps small labels above 4.5:1. A control spends the accent once per state: labels next to checked controls, input affixes and field markers stay neutral.
- **Foreground (`fg`) on Background (`bg`):** the primary button is an inverted ink block rather than an accent block, which keeps the accent free for state.
- **Greys (`gray-100`–`gray-900`):** `gray-100` for quiet fills (ghost hover, table row hover, secondary surfaces), `gray-300` for resting borders and unlit progress and slider cells (with a 1px `gray-500` edge, which keeps lit and unlit cells above 3:1 in every tone), `gray-900`/`border-strong` only for emphasis borders. Chart ink uses `fg-muted`, never a mid grey.
- **Status (`success`, `warning`, `danger`):** each pairs with a `-subtle` tint for low-emphasis badges; solid status fills are for small elements only.
- Every theme scope is overridable through the `--pxl-*` custom properties; components must read colours from tokens, never from literals.

## Themes

Themes are selected with `data-theme="light" | "dark"` on any element and default to the OS setting. Frontmatter holds light values; dark values are:

| Token            | Light     | Dark      |
| ---------------- | --------- | --------- |
| `bg`             | `#ffffff` | `#000000` |
| `bg-subtle`      | `#fafafa` | `#0a0a0a` |
| `fg`             | `#0a0a0a` | `#ededed` |
| `fg-muted`       | `#666666` | `#a1a1a1` |
| `gray-100`       | `#f2f2f2` | `#1a1a1a` |
| `gray-200`       | `#ebebeb` | `#1f1f1f` |
| `gray-300`       | `#e0e0e0` | `#292929` |
| `gray-400`       | `#c9c9c9` | `#2e2e2e` |
| `gray-500`       | `#a8a8a8` | `#454545` |
| `gray-600`       | `#8f8f8f` | `#878787` |
| `gray-700`       | `#666666` | `#8f8f8f` |
| `gray-800`       | `#4d4d4d` | `#a1a1a1` |
| `gray-900`       | `#171717` | `#ededed` |
| `accent`         | `#0070f3` | `#3291ff` |
| `accent-fg`      | `#ffffff` | `#000000` |
| `accent-subtle`  | `#e9f2ff` | `#0a1a33` |
| `accent-text`    | `#0060d1` | `#3291ff` |
| `success`        | `#08863a` | `#3ccf6e` |
| `success-subtle` | `#e6f6ec` | `#0b2615` |
| `warning`        | `#b45309` | `#f5a623` |
| `warning-subtle` | `#fff4e0` | `#2b1d05` |
| `danger`         | `#e5001f` | `#ff4d5e` |
| `danger-fg`      | `#ffffff` | `#000000` |
| `danger-subtle`  | `#ffebee` | `#330a10` |
| `border`         | `#e0e0e0` | `#292929` |
| `border-strong`  | `#171717` | `#ededed` |

In dark mode, elevation comes from lighter borders and surfaces rather than shadows, because dark shadows are invisible on `#000`.

## Typography

Three families with strict roles:

- **Geist (sans):** all interactive text — button labels, badge text, switch labels — plus body and descriptions. Sentence case; no uppercase transforms on labels.
- **Geist Mono:** numeric readouts such as progress percentages, always with tabular figures so values do not jitter.
- **Geist Pixel:** display and title roles only (hero text, `ScrambleText`, a featured card via `CardTitle pixel`). Card and dialog titles default to the sans `heading` role, so a dashboard of cards does not turn the signature into a texture. It is never used below the `title` size, where its square glyphs look blurry and crude.

Pixel type is the loudest signal in the system; one pixel-set element per component is the ceiling.

## Layout

All spacing snaps to the 4px `unit`; use the `space-*` steps and avoid in-between values. Component internals use `space-2`–`space-3` for gaps and `space-4`–`space-6` for padding. Every component height comes from the `sizes` scale (`--pxl-size-*`): 24px for inline elements (badges, small chips, calendar weekday row), 32 / 40 / 48px for small / medium / large controls, so mixed controls align on one baseline. Menu and listbox rows use 32px, compact icon buttons (dialog, alert and toast close) 32px, and the command menu search 48px. Kbd is sized to text, not to the control scale. Interactive targets are at least 24px (WCAG 2.5.8); when the drawn shape is smaller (small switch), the hit area is padded invisibly.

On coarse pointers, text fields render at 16px so iOS Safari does not zoom on focus.

Disabled controls use `--pxl-opacity-disabled` (0.45) everywhere.

## Elevation & Depth

Depth is soft and shallow. Resting surfaces are flat and defined by a 1px `border`; elevation appears only as feedback.

- **Resting:** no shadow; surfaces are defined by a 1px `border`.
- **Hover lift:** translate up by 1px (2px on cards) and add a diffuse, low-opacity shadow (two layers: `0 1px 2px` and `0 4px 12px`, both under 10% black in light mode). Never offset shadows diagonally and never use zero-blur elevation shadows (spread-only rings, like the swatch selection, are outlines, not elevation).
- **Pressed:** remove the lift and scale to `0.98`.
- **Dark mode:** shadows are removed; hover strengthens the border to `gray-500`.
- **Floating surfaces:** popovers, menus, toasts, dialogs and the command menu use `shadow-lg`; modal ones sit over the `overlay` veil. Tooltips stay flat and inverted: `gray-900` surface with `bg` text and no border.
- **`shadow-pixel`:** a hard 4px offset shadow kept for decorative blocks only (illustrations, empty states, marketing). Never on interactive controls.

## Shapes

Shapes are softly rounded rectangles. Corners use `rounded` tokens via `border-radius`. The `clip-notch` stepped corner (`--pxl-clip-notch`) is decorative only, like `shadow-pixel`: it also clips shadows and focus rings, so it never goes on interactive controls.

- `xs` — pixel cells (progress segments, loader cells, badge dot): the corner is barely softened so cells still read as pixels.
- `sm` — small inline elements and focus-ring insets.
- `md` — buttons and inputs.
- `lg` — cards and containers.
- `full` — pills: badges, switch track and thumb.

Nested shapes use a smaller radius than their parent (outer radius minus inner padding) so curves stay concentric.

## Components

- **Button:** primary is the inverted ink block; secondary is `bg` with a 1px `gray-500` edge (`gray-700` on hover); ghost has no fill until hover. Hover lifts per Elevation and fades in a dither of 4px cells inside the trailing padding, clear of a text label. Loading dots are `xs` cells that fade smoothly.
- **Badge:** pill shape, sentence-case sans label. The status dot is a square `xs` cell and its pulse is a smooth opacity breathe that runs three times on mount and then holds steady, not a hard blink.
- **Switch:** pill track (`gray-600` when off, so the control meets 3:1 against the page) with a round white thumb in both themes (`--pxl-thumb`, with its contact shadow `--pxl-shadow-thumb`); the "on" fill crossfades to `accent` and the thumb travels with the spring ease. Hover shifts the track in both states: off darkens, on mixes 15% `fg` into the fill (darker in light mode, lighter in dark). No stepped wipe.
- **Progress:** keeps its segmented track as a pixel signature, with `xs`-rounded cells; cells light up with a smooth stagger and the indeterminate comet uses eased opacity, not frames.
- **Loader:** the 3×3 grid is the one place where stepped timing stays, because the frame-by-frame snake is the component's identity.
- **Card:** `lg` radius, 1px `border`, flat at rest; the title uses the sans `heading` role, with `pixel` as an opt-in for one featured card. A clickable card holds a `CardLink` whose hit area stretches over the whole card (other links and buttons inside stay on top); only then does the card lift per Elevation, strengthen its border to `gray-500` and show the focus ring. A card never shows a pointer cursor without a real link. The highlight state is a static `accent` border, not marching pixels.
- **ScrambleText:** unchanged; it is a deliberate pixel moment set in Geist Pixel.
- **Form controls (Input, Textarea, Select, Checkbox, Radio, Slider):** `md` radius, 1px `border`, 32/40/48px heights; `Field` wires label, description and error with `aria-describedby`. The slider track is a row of `xs` cells, the progress signature reused.
- **Text entry (Input, Textarea, Select):** `bg-subtle` resting surface with a `gray-600` border; hover reveals `bg` and strengthens the border to `gray-800`. Any focus turns the border `accent`; keyboard focus (`:focus-visible`) adds a 1px outline flush against it, reading as one 2px ring rather than a border plus a separate offset ring. Input affixes sit in neutral `gray-100` compartments that do not change colour on focus; Select gives its pixel chevron a matching compartment and stays a native `<select>`; where `appearance: base-select` is supported its list is styled like the Pickers overlay with a pixel check, otherwise the OS picker remains. Disabled controls return to the quiet `border` token.
- **Selection (Checkbox, Radio):** 20px controls aligned to the first label line and medium-weight `fg` labels that keep their colour when selected; the control alone carries the accent. Checkbox keeps its pixel check; Radio pairs a round frame with an 8px square cell on `accent-subtle`. A brief press compresses the frame, and selection settles with the existing spring.
- **Field:** a single 4px cell leads the label; `gray-600` at rest, `fg` while editing, danger on error. Error takes precedence over focus, and disabled fields remain neutral.
- **Overlays (Dialog, Popover, Tooltip, Menu, Toast):** `lg` radius, `bg` surface with a 1px `border` (the tooltip is the exception: `sm` radius, inverted `gray-900` surface, no border), floating ones entering with `pxl-float-in` from the side they open on, scaling from the point that faces their anchor (`--pxl-origin`), and leaving in `dur-fast` with `pxl-float-out` before they unmount. Dialog sits on the native `<dialog>` and transitions in (`dur-base`, rising 8px from `scale(0.98)`) and out (`dur-fast`, back to `scale(0.98)`), keeping its content until the exit ends; toast shows its timeout as a pixel countdown and, on dismissal, fades towards its edge while collapsing so the stack closes up. Once a tooltip is showing, or closed under 300ms ago, the next one appears at once and without animation.
- **Pickers (Autocomplete, MultiSelect, DateField, DatePicker, DateRangePicker):** reuse the Input box and its compartments; suggestion lists and calendar panels are floating overlays (`lg`, `shadow-lg`, `pxl-float-in`) with `gray-100` active rows and an `accent` check. Date segments are spin buttons that tint `accent-subtle` while focused.
- **Color (ColorArea, ColorSlider, ColorField, ColorSwatch, ColorSwatchPicker, ColorPicker):** the area is a grid of hard-edged colour cells and the thumb snaps to a cell, its one pixel signature; sliders reuse the Slider cell track at the same size (16px thumb, 8px track). Swatches sit on a checkerboard so alpha stays visible, and the selected preset gets a 2px `fg` ring drawn as a shadow, so the focus outline sits outside it instead of replacing it. Hairline edges use `fg` at 16%, never black; the white thumbs are the exception and keep the fixed dark `thumb-ring`, because they sit on the user's colour, not on the themed page. Under forced colours the colour previews opt out with `forced-color-adjust: none` and the selection falls back to a `CanvasText` border, so the focus outline still shows. ColorPicker is an Input-styled trigger opening a Popover panel.
- **Pagination, Toolbar, Navbar:** Pagination marks the current page with the primary button's inverted `fg`/`bg` block and hides the step labels on narrow screens. Toolbar is a roving-tabindex row of ghost buttons; pressed buttons turn `accent-subtle`. Navbar uses disclosure menus (not `menubar`), marks the current link, in the bar and in its menus, with neutral `fg` text and a single 4px `accent` cell and collapses behind a toggle under 640px of container width.
- **Calendar:** a 7×6 grid of `md` day cells; the selected day is solid `accent`, range days `accent-subtle`, and today is marked by a single 4px `accent` cell, its one pixel signature.
- **Alert, Chip, Link:** Alert is an `lg` block tinted from its tone with a matching icon; Chip is a pill with a `gray-500` edge that turns `accent-subtle` when selected and carries a round remove button whose hit area spans the chip height; Link is `accent-text` with a faint underline at rest (40% of its colour, so it never depends on colour alone) that strengthens on hover, and marks external targets with a pixel arrow.
- **Navigation and structure (Tabs, Breadcrumb, Accordion, Table, Separator, Skeleton, Kbd):** quiet greys; tabs slide a 2px `fg` indicator with the spring ease; accordion rows fill with `gray-100` on hover; breadcrumb separators trail their item, so a wrapped line never starts with one; skeletons are `gray-200` with a slow eased sweep; Kbd is a `bg` keycap with a `gray-500` edge and a 3px base.
- **Drawer, AlertDialog, HoverCard, ContextMenu:** follow the Overlays rules. Drawer is a native `<dialog>` pinned to an edge (320/400/560px) that slides in over `dur-base`; the bottom drawer rounds only its top corners. AlertDialog is a 420px `alertdialog` with its footer on `bg-subtle`; it never closes from the backdrop, focuses Cancel first and holds a loading confirm while an async action runs. HoverCard is a Popover-styled surface opened after a hover delay or on keyboard focus, never by touch. ContextMenu reuses the floating Menu at the pointer.
- **Toggle, ToggleGroup, SegmentedControl:** toggles are `bg` buttons with a `gray-500` edge whose pressed state is `accent-subtle` with `accent-text` (hover deepens it rather than replacing it); groups use a roving tabindex. The segmented control is a `gray-100` track with a `bg` indicator that slides with the spring ease, like Tabs.
- **NumberField, TimeField, TimePicker, PinInput, FileUpload, Rating:** NumberField and TimeField reuse the Input box: stepper buttons and the clock trigger sit in its `gray-100` compartments and tint toward `accent` while pressed, numerals are tabular mono and time segments tint `accent-subtle` like date segments. The TimePicker list follows the Pickers overlay and marks the selected time with a 4px `accent` cell. PinInput cells are input boxes 1.2× as tall as they are wide; empty cells hold an unlit 4px cell and masked digits pop in as an 8px `fg` square. FileUpload is a dashed `lg` drop zone that turns `accent-subtle` while dragging, swapping its icon for the animated uploading one, and lists refused files under it in Field's danger message style. Rating stars are the solid pixel star, `gray-600` when off (3:1 against the page, like the off switch) and `accent` when lit, with the chosen star popping in; read-only scores clip a lit copy for fractions.
- **Avatar, Sidebar, Stepper, Timeline:** Avatar shows initials on `gray-200` until the photo loads, with presence as a square status cell; groups overlap with a `bg` ring. Sidebar rows are 32px; the current item gets a `gray-100` row, `fg` text and a single 4px `accent` cell, as in Navbar, and the collapsed rail keeps icons only, with a hairline above each labelled group. Stepper markers are `sm`-rounded 24px squares (`accent-subtle` current, inverted `fg` complete, danger on error) joined by a row of 4px cells that wipes in `fg` along the direction of progress (`dur-slow`) as a step completes, and the new check pops in. On screens narrower than 30rem a horizontal stepper keeps only the current step's label. Timeline joins 8px square markers with a dotted rail of 2px cells; tones tint the marker only.
- **ScrollArea, Collapsible, ResizablePanels:** ScrollArea is focusable and draws a 6px square `xs` thumb in `gray-500`. Collapsible is a 32px ghost summary row with a chevron that turns from right to down, animating `::details-content` like Accordion. Resizable handles are 1px `border` lines with a 13px hit area and a grip of three 2px cells; they turn `gray-600` on hover and `accent` on keyboard focus.
- **Layout, Typography:** Stack, Grid and Container add no surface of their own; gaps take `space-*` steps only and Container caps at 640/768/1024/1280px with `space-4` side padding (`space-6` from 40rem). Heading uses the sans `heading` role at every size and switches to Geist Pixel only with `pixel` at `lg` and above; Text tones reuse `fg-muted`, `accent-text` and the status colours; inline Code is Geist Mono on `gray-100` with a 1px `border` and `sm` radius.
- **CodeBlock, DiffViewer:** one `lg` frame with a 1px `border`, a `bg` header and a `bg-subtle` body in 13px mono. A highlighted line is an accent tint with a 4px `accent` cell in the gutter, never a side bar. DiffViewer sums up the change with five cells split between `success` and `danger`; collapsed lines are a 28px `gray-100` row whose three stacked cells spread on hover.
- **Kanban, TreeView, VirtualList, Carousel:** Kanban columns are equal-height `lg` surfaces with a mono count; an empty column shows a dashed drop slot. TreeView draws one hairline per level and marks the selected row with `gray-100` and a trailing 4px `accent` cell. VirtualList adds no surface of its own. Carousel indicators are square cells; the current one widens to 20px of `accent` and, under autoplay, fills over the time left on the slide.
- **EmptyState, ButtonGroup, CopyButton, CircularProgress, Marquee:** EmptyState centres a sans title and muted description under a 48px icon tile with a `border-strong` edge and `shadow-pixel`, its one decorative pixel moment: the tile lands on its shadow from a deeper offset, then title, description and actions rise in a short stagger; `bordered` adds a dashed `gray-500` `lg` frame. Attached ButtonGroups square the inner corners, overlap 1px borders, drop the hover lift and divide solid fills with a 28% hairline. CopyButton is a secondary Button (square when icon-only) whose copy icon swaps for a `success` check that pops in; with a visible label, the label crossfades to `copiedLabel` at a fixed width and secondary/ghost fills flash `success-subtle`; a failed copy shows a `danger` cross and `errorLabel` the same way. CircularProgress arranges the Progress cells in a ring (32/48/64px) that lights clockwise, with the same flash and comet. Marquee loops linearly, pauses on hover, on focus or tap (it is focusable, and drops its edge fade while showing the focus ring) and through `paused`, fades its edges with a mask and, under reduced motion, stops and becomes scrollable.
- **Signature components:** PixelAvatar (symmetric identicon from a hash), PixelImage (mosaic that sharpens, with an optional Bayer dither in two theme colours), PixelMatrix (declarative dot-matrix glyphs and frame animations), PixelQR (crisp QR codes, always dark on white so they scan), PixelTransition (stepped dither dissolve for the View Transitions API), Terminal (13px mono, a 6px level cell in the gutter, block cursor), PixelIcons (16×16, `crispEdges`, with frame-by-frame animated variants and monochrome brand marks in `currentColor`), CommandMenu (results decode with ScrambleText, a 4px `accent` cell marks the active row, unlit cells when nothing matches), mini charts (bars, sparklines, heatmaps and uptime strips in cells) and FlipClock (split-flap digits in Geist Pixel). Each is one deliberate pixel moment.
- **Focus:** every interactive component shows a 2px `accent` ring offset by 2px that follows the element's radius. Cells and compartments packed edge to edge (calendar days, the date picker trigger) draw the same ring inset by 2px so neighbours do not clip it; date segments signal focus with their `accent-subtle` tint instead. Text fields are another exception: their ring sits flush with the accent border (see Text entry). A selected colour swatch pushes its focus ring out to 4px so it wraps the `fg` selection ring instead of covering it.

## Do's and Don'ts

- Do use smooth easing (ease-out for entrances, the spring ease for movement) for state changes; reserve `steps()` for the loader, `ScrambleText`, the terminal cursor, the PixelTransition dissolve and animated PixelIcons, where frame-by-frame motion is the identity.
- Do keep at most one pixel-signature element per component.
- Do respect `prefers-reduced-motion` by making transitions instant and stopping loops.
- Do time ambient loops with the `dur-loop-fast|loop|loop-slow` tokens; colour and background fades use `linear` over `dur-fast`, the system convention for non-spatial changes.
- Do gate hover motion (lifts, sweeps, icon frames) behind `@media (hover: hover) and (pointer: fine)` so taps on touch screens never trigger it.
- Don't use hard offset shadows (`shadow-pixel`), notched corners (`clip-notch`) or uppercase pixel labels on interactive controls.
- Don't use Geist Pixel for body text, labels or anything below the `title` size.
- Don't introduce a second accent colour; status colours communicate state only.

## Tailwind CSS v4

`@pablo-v/tokens/tailwind.css` maps the tokens to theme variables with `@theme inline`, so utilities follow the live theme: `font-pixel` (and `font-pixel-grid|circle|triangle|line`), `font-pxl-sans|mono`, `text-pxl-*`, `bg-pxl-*`/`text-pxl-*` colours, `rounded-pxl-*`, `shadow-pixel`, `shadow-pxl-sm|md|lg`, `ease-pxl-*`, plus the `clip-notch` and `pixelated` utilities. The same decorative-only rule applies to `shadow-pixel` and `clip-notch`. Import the PixelUI stylesheets with `layer(components)` so utilities can override component styles.
