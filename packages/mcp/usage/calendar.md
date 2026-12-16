Use for an always-visible month grid: a booking page, a schedule sidebar, an availability view.

- A date inside a form: use `DatePicker` (or `DateRangePicker`), which combines a typed field with this calendar in a pop-up.
- `mode="range"` selects a start and end; `onValueChange` fires once both ends are picked.
- Values are local-midnight `Date`s; time of day is ignored. Use `min`, `max` and `isDateDisabled` rather than rejecting a pick afterwards.
- Without `locale`, server-rendered markup uses `en-US` and switches to the browser's language after hydration, and today is marked only on the client. Pass `locale` (and `weekStartsOn`) when the server knows the user's language.
- Dates are always Gregorian: in locales whose default calendar differs (`fa-IR`, `th-TH`), month names and years still follow the Gregorian grid.
- The package also exports date helpers (`toISODate`, `parseISODate`, `addDays`, ...) for the same local-date model.
