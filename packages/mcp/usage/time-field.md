Use `TimeField` for typing a time and `TimePicker` when suggested times help (scheduling, reminders).

- The value is always a 24-hour string (`"14:30"`, or `"14:30:00"` with `granularity="second"`), whatever clock the user sees.
- The displayed clock follows `locale`; force it with `hourCycle`. Without `locale`, server-rendered markup uses `en-US` and switches to the browser's language after hydration.
- On a 12-hour clock the period segment takes A or P, or the first letter of the locale's labels when they differ (ص / م in Arabic).
- `min` and `max` flag out-of-range times with the error style; they do not block typing.
- `required` blocks native form submission until every segment is filled. `disabled` leaves the value out of the form.
- Date and time together: place it beside a `DatePicker`. Wrap it in `Field` for the label and error.
