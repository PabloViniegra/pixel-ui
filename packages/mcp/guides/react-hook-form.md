# PixelUI with react-hook-form and Zod

Tested with `react-hook-form` 7, `@hookform/resolvers` 7 and `zod` 4.

```bash
pnpm add react-hook-form @hookform/resolvers zod
```

## Two kinds of control

**Native-backed controls take `register` directly.** They forward `ref`, `name`, `onChange` and
`onBlur` to a real `<input>`, `<textarea>` or `<select>`, so react-hook-form stays uncontrolled
and fast: `Input`, `PasswordInput`, `Textarea`, `Select` and `Checkbox`.

**Value controls need `Controller`.** They report a typed value through a callback instead of a
DOM event:

| Component                   | Value                      | Callback          |
| --------------------------- | -------------------------- | ----------------- |
| `Switch`                    | `boolean`                  | `onCheckedChange` |
| `RadioGroup`                | `string`                   | `onValueChange`   |
| `Slider`                    | `number`                   | `onValueChange`   |
| `NumberField`               | `number \| null`           | `onChange`        |
| `Rating`                    | `number`                   | `onChange`        |
| `PinInput`                  | `string`                   | `onChange`        |
| `Autocomplete`              | `string \| null`           | `onChange`        |
| `MultiSelect`               | `string[]`                 | `onChange`        |
| `DateField`, `DatePicker`   | `Date \| null`             | `onChange`        |
| `DateRangePicker`           | `DateRange \| null`        | `onChange`        |
| `TimeField`, `TimePicker`   | `string \| null` (`HH:mm`) | `onChange`        |
| `ColorField`, `ColorPicker` | hex `string`               | `onChange`        |
| `FileUpload`                | `File[]`                   | `onChange`        |

Pass `value={field.value}` and the callback as `field.onChange`; react-hook-form reads only the
first argument, so the extra option argument of `Autocomplete` and `MultiSelect` is ignored.
`Switch` applies a setting immediately; for a choice submitted with the form use a registered
`Checkbox` instead.

Also pass `field.onBlur` and `field.ref` where the component accepts them (anything built on an
`<input>`), so touched state and focus-on-error work.

## Errors

- Wrap each control in `Field` and pass `errors.<name>?.message` (or `fieldState.error?.message`)
  to `error`. `Field` sets `aria-invalid` and `aria-describedby` on PixelUI controls; never set
  `invalid` yourself as well.
- `RadioGroup` has its own `label` and `error`; do not wrap it in `Field`.
- `Checkbox` and `Switch` carry their own label and have no error slot. Render the message in a
  `Text tone="danger"` and point the control's `aria-describedby` at it.
- Use `noValidate` on the `<form>` so the schema, not the browser, reports errors.

## Empty values in the schema

Value controls report `null` while empty. Type the form input and output separately with
`useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>`, accept `null` on input and
narrow it with `.nullable().pipe(...)`, so `defaultValues` can be empty and the submit handler
still receives a `Date` or `number`. A required checkbox is `z.boolean().pipe(z.literal(true))`.

## Example

<!-- include: react-hook-form.tsx -->
