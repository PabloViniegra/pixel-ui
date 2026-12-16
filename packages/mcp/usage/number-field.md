Use for an exact number the user types or nudges: quantity, port, replicas.

- An approximate value in a range: `Slider`. Identifiers that happen to be digits (phone, card, ZIP): `Input` with `inputMode="numeric"`.
- The value is `number | null`. `onValueChange` fires on commit (blur or Enter) and on each step, not on every keystroke.
- Set `min`, `max` and `step`. Wrap it in `Field` for the label and error.
- In non-English UIs, translate the stepper buttons with `incrementLabel` and `decrementLabel`.
- For regional separators, currency or units pass `locale` (e.g. `'de-DE'` shows and reads `1.234,5`) and `formatOptions`. Typed text may leave out the symbol. Pass an explicit `locale` when server rendering so server and browser agree. Without either prop the value shows as plain digits with a `.` decimal.
- Typed and stepped values round to the decimals of `step`: use `step={0.01}` for cents, and for `style: 'percent'` (the value 0.5 shows as 50 %).
