# @pablo-v/marquee

## 0.2.0

### Minor Changes

- 0ae4d1d: Data display fixes:

  - Avatar initials take whole characters (accents, combining marks, emoji), skip leading quotes and brackets, and use a single character for Chinese, Japanese and Korean names.
  - Kbd: write `Mod`, `Ctrl`, `Alt`, `Shift` and `Meta` in `keys` to show the viewer's platform keys (`Mod` is ⌘ on Apple, Ctrl elsewhere). Symbol keys such as ⌘, ⌥ and ⌫ get a spoken name. New `useKbdPlatform` hook.
  - Marquee shows a pause/play button by default (WCAG 2.2.2), with `defaultPaused`, `onPausedChange`, `pauseLabel`, `playLabel` and `controls={false}` for a custom control. Focus now pauses only while it is on the strip, so the button can resume it. The strip, its focus outline and the edge fade moved to an inner `pxl-marquee__viewport` element.
  - `CardTitle level` sets the heading element (`h2`–`h6`, default `h3`).
  - Timeline wraps long URLs and hashes instead of overflowing narrow screens.
  - `Text truncate` now works on inline elements such as `as="span"`.

### Patch Changes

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

## 0.1.1

### Patch Changes

- af365a4: Make Marquee scroll through its full content before repeating so loops stay seamless.

## 0.1.0

### Minor Changes

- 9d3187c: Add Stack, Grid and Container layout primitives; Heading, Text and Code typography; EmptyState; CopyButton; Marquee; ButtonGroup in `@pablo-v/button`; and CircularProgress in `@pablo-v/progress`.
