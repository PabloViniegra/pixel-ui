---
"@pablo-v/core": minor
"@pablo-v/checkbox": minor
"@pablo-v/switch": minor
"@pablo-v/slider": minor
"@pablo-v/rating": minor
"@pablo-v/toggle": minor
"@pablo-v/file-upload": minor
"@pablo-v/radio": patch
"@pablo-v/pin-input": patch
"@pablo-v/number-field": patch
"@pablo-v/time-field": patch
"@pablo-v/date-field": patch
"@pablo-v/date-range-picker": patch
"@pablo-v/multi-select": patch
"@pablo-v/autocomplete": patch
"@pablo-v/color": patch
"@pablo-v/dialog": patch
"@pablo-v/drawer": patch
"@pablo-v/flip-clock": patch
"@pablo-v/mcp": patch
---

Form controls follow one contract for `Field`, native forms and reset.

- Checkbox, Switch, Slider, Rating, SegmentedControl and FileUpload take the label, error,
  `required` and `disabled` from a surrounding `Field`, and accept `invalid`.
- Switch submits `value` (default `'on'`) under `name` while on. SegmentedControl submits its
  value under `name`. FileUpload accepts `name` and `required` and keeps the native input in sync
  with the kept files, so `FormData` and Server Actions receive them.
- Rating accepts `required`.
- Uncontrolled custom controls return to `defaultValue` when their form is reset, dropping any
  partly typed value. They respect cancelled resets and the owning form, including controls
  associated through `form`.
- Core: `useFormReset`; `useControllableState` also returns a `reset`; `mergeRefs` runs React 19
  ref cleanups.
- SegmentedControl no longer loses its sliding indicator when given a `ref`.
- Dialog, Drawer, FlipClock and ColorSwatch type `size` as `PixelSize` (same values).
