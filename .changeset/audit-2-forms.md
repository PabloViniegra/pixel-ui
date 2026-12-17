---
"@pablo-v/autocomplete": patch
"@pablo-v/multi-select": patch
"@pablo-v/date-field": patch
"@pablo-v/date-range-picker": patch
"@pablo-v/time-field": patch
"@pablo-v/pin-input": patch
"@pablo-v/toggle": minor
"@pablo-v/react": minor
"@pablo-v/mcp": patch
---

Form fixes from the second audit:

- Disabled Autocomplete, MultiSelect, DateField, DateRangePicker, TimeField, PinInput and SegmentedControl no longer submit their value: their hidden inputs are disabled too.
- `required` now blocks native submission. Autocomplete and MultiSelect check the selection, not leftover search text. DateField, TimeField and PinInput mark their segments or cells as required, and DateField also rejects an impossible date such as 31/02.
- Autocomplete and MultiSelect keep the label of options selected through `value` or `defaultValue` once a new async search drops them.
- SegmentedControl gains `disabled` and follows a disabled `Field`.
