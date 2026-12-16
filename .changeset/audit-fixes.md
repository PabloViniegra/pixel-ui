---
"@pablo-v/command-menu": patch
"@pablo-v/mcp": patch
---

CommandMenu no longer renders an empty listbox when a search has no results, which axe flagged under `aria-required-children`; the search input reports `aria-expanded="false"` in that state. The FileUpload usage guide now documents how `accept` rules match, why `image/*` admits WEBP and GIF, and each rejection reason.
