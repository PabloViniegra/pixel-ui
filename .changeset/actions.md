---
"@pablo-v/chip": patch
"@pablo-v/copy-button": patch
"@pablo-v/toggle": minor
"@pablo-v/mcp": patch
---

Actions fixes:

- Removing a chip moves focus to the next chip, or the previous one, instead of dropping it on the page. Truncated labels show the full text on hover.
- CopyButton falls back to the browser's copy command where the Clipboard API is missing (plain-HTTP pages), and announces repeat copies again.
- `ToggleGroup disabled` disables every item.
