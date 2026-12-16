---
"@pablo-v/autocomplete": minor
"@pablo-v/multi-select": minor
"@pablo-v/number-field": minor
"@pablo-v/calendar": minor
"@pablo-v/date-field": minor
"@pablo-v/date-picker": minor
"@pablo-v/date-range-picker": minor
"@pablo-v/file-upload": minor
"@pablo-v/pin-input": minor
"@pablo-v/rating": minor
"@pablo-v/time-field": minor
"@pablo-v/color": minor
"@pablo-v/mcp": patch
---

Add `onValueChange` to every component that reported its value through `onChange(value)`, so
`onChange` is always the native event. `onChange(value)` still works as a deprecated alias until
1.0; `onValueChange` wins when both are passed.
