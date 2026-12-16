---
"@pablo-v/number-field": minor
"@pablo-v/pin-input": minor
"@pablo-v/multi-select": minor
"@pablo-v/autocomplete": patch
"@pablo-v/time-field": patch
"@pablo-v/color": patch
"@pablo-v/calendar": patch
"@pablo-v/date-field": patch
"@pablo-v/mcp": patch
---

Regional formats, autofill and server search for form controls.

- NumberField accepts `locale` and `formatOptions`: it shows and reads the locale's separators
  (`1.234,5` in `de-DE`), currency and units. Rounding to the step no longer drifts (2.55 with
  step 0.1 gives 2.6) and steps written as `1e-7` work.
- PinInput accepts `autoComplete` (`off` for a PIN the user remembers). An autofilled code over a
  filled first cell no longer loses its first character.
- MultiSelect accepts `inputValue` and `onInputChange` for server search. MultiSelect chips and the
  Autocomplete label survive results that no longer include the chosen options, and both report
  `aria-expanded="false"` while no option is listed.
- TimeField takes the period from the first letter of the locale's labels too.
- ColorField no longer truncates pasted text into a different colour; Escape restores the last
  valid one.
- Calendar and DateField stay Gregorian in locales with another default calendar (`fa-IR`,
  `th-TH`).
