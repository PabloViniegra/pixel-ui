---
"@pablo-v/diff-viewer": patch
"@pablo-v/autocomplete": patch
"@pablo-v/multi-select": patch
"@pablo-v/date-field": patch
"@pablo-v/react": patch
"@pablo-v/mcp": patch
---

- DiffViewer: huge files no longer freeze the page. Past a few million line comparisons a region is first aligned on lines unique to both sides (patience diff); 30 000 lines with scattered edits go from seconds to milliseconds.
- Autocomplete and MultiSelect gain `unmatchedMessage`, and DateField `invalidDateMessage`, to translate the new validation messages.
