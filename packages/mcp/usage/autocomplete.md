Use to pick exactly one value from a list long enough to need searching (roughly more than 10 options): countries, users, repositories.

- Short fixed list: use `Select` (or `RadioGroup` / `SegmentedControl` for 2 to 5 visible options). Several values: use `MultiSelect`. Free text with no fixed options: use `Input`.
- The value is always one of `options` or `null`; text that matches nothing is discarded on blur. It is not a search box.
- `required` checks the selection, not the text: typed text that matches no option blocks native submission with `unmatchedMessage`; translate it with the rest of the strings. `disabled` leaves the value out of the form.
- Wrap it in `Field` for the label and error. `onValueChange` receives the value and the full option.
- Server search: pass the results as `options`, `filter={() => true}` so they are not filtered again, and fetch from `onInputChange`, ignoring answers older than the latest request. Set `loading` while a request is in flight: an empty list shows `loadingMessage` instead of `emptyMessage`, and listed options stay until new ones arrive. The selected option, picked or given through `value`, keeps its label when later results no longer include it.
