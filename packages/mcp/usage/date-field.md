Use for typing a known date quickly from the keyboard: a birth date, a document date.

- When browsing a calendar helps (near-future dates, weekdays matter): use `DatePicker`. Start and end together: use `DateRangePicker`.
- The value is a `Date` or `null`; `onValueChange` only fires with a complete, valid date or `null`.
- The segment order follows `locale`. Without it, server-rendered markup uses `en-US` and switches to the browser's language after hydration. Pass `name` to submit the value as `YYYY-MM-DD`.
- `required` blocks native form submission while the date is empty, incomplete or impossible (31/02); translate the latter's message with `invalidDateMessage`. `disabled` leaves the value out of the form.
- Wrap it in `Field` for the label and error.
