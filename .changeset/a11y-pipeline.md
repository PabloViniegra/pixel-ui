---
"@pablo-v/core": patch
"@pablo-v/tokens": patch
"@pablo-v/autocomplete": patch
"@pablo-v/card": patch
"@pablo-v/mcp": patch
---

Accessibility fixes found by the new WCAG 2.2 test pipeline:

- Escape in a nested Dialog, AlertDialog or Drawer now closes only the innermost one. React propagated the `cancel` event to every dialog around it, so the whole stack closed at once.
- `prefers-reduced-motion` now also stops the fade on dialog backdrops.
- The Autocomplete and MultiSelect popup now scrolls the listbox itself, so axe recognises it as a combobox popup when it overflows on short screens.
- Card uses `box-sizing: border-box`, so `width: 100%` or `max-width: 100%` no longer overflows its container by the padding.
