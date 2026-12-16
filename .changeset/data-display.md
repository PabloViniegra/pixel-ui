---
"@pablo-v/avatar": patch
"@pablo-v/kbd": minor
"@pablo-v/marquee": minor
"@pablo-v/card": minor
"@pablo-v/timeline": patch
"@pablo-v/typography": patch
"@pablo-v/mcp": patch
---

Data display fixes:

- Avatar initials take whole characters (accents, combining marks, emoji), skip leading quotes and brackets, and use a single character for Chinese, Japanese and Korean names.
- Kbd: write `Mod`, `Ctrl`, `Alt`, `Shift` and `Meta` in `keys` to show the viewer's platform keys (`Mod` is ⌘ on Apple, Ctrl elsewhere). Symbol keys such as ⌘, ⌥ and ⌫ get a spoken name. New `useKbdPlatform` hook.
- Marquee shows a pause/play button by default (WCAG 2.2.2), with `defaultPaused`, `onPausedChange`, `pauseLabel`, `playLabel` and `controls={false}` for a custom control. Focus now pauses only while it is on the strip, so the button can resume it. The strip, its focus outline and the edge fade moved to an inner `pxl-marquee__viewport` element.
- `CardTitle level` sets the heading element (`h2`–`h6`, default `h3`).
- Timeline wraps long URLs and hashes instead of overflowing narrow screens.
- `Text truncate` now works on inline elements such as `as="span"`.
