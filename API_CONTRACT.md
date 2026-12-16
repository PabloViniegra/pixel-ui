# API contract

Every PixelUI component follows these rules, so a prop learnt on one component works on all of
them. New components must follow them; existing deviations are listed at the end with the phase
that resolves them.

## Element and passthrough

- Props extend the rendered element: `ComponentPropsWithRef<'button'>`, then `Omit` only what the
  component redefines (`size`, `value`, `onChange`…).
- `...rest` goes to the root element, so `className`, `style`, `id`, `data-*` and `aria-*` work
  everywhere. `className` is merged, never replaced.
- `ref` is a regular prop (React 19) and points at the element that receives `...rest`. For form
  controls that is the native `<input>`, `<select>` or `<textarea>`, so React Hook Form's
  `register` and `focus()` work.

## Size

- `size?: PixelSize` (`'sm' | 'md' | 'lg'`, default `'md'`), exposed as `data-size`.
- A component may support fewer steps (`Exclude<PixelSize, 'lg'>`) when a larger one makes no
  sense; document why in its usage guide.
- Non-step sizes use their own name and type: `size: number` for SVG pixel sizes (PixelIcon,
  PixelQR), `ContainerSize` and typography scales for layout.

## Values

| Kind                        | Controlled            | Uncontrolled                        | Callback                              |
| --------------------------- | --------------------- | ----------------------------------- | ------------------------------------- |
| Value the component manages | `value`               | `defaultValue`                      | `onValueChange(value, …details)`      |
| Boolean on/off              | `checked` / `pressed` | `defaultChecked` / `defaultPressed` | `onCheckedChange` / `onPressedChange` |
| Overlay visibility          | `open`                | `defaultOpen`                       | `onOpenChange(open)`                  |
| Any other state             | `<state>`             | `default<State>`                    | `on<State>Change`                     |

- `onChange` is always the native DOM event of the element that receives `...rest`. A component
  whose value isn't a native input value must `Omit` `onChange` and expose `onValueChange`.
- Callbacks receive the parsed value first (`Date`, `number`, `string[]`, `File[]`), `null` when
  cleared, and extra details after it (the selected `ListboxOption`).
- Use `useControllableState` from `@pablo-v/core`; never mirror props into state.
- **Migration:** until 1.0, the 13 components that used to call `onChange(value)` keep accepting
  it as a `@deprecated` alias of `onValueChange` (Autocomplete, MultiSelect, NumberField,
  Calendar, DateField, DateSegments, DateRangePicker, FileUpload, PinInput, Rating, TimeField and
  the Color components). `onValueChange` wins when both are passed.

## Form state

- `disabled`, `required`, `readOnly` and `name` behave like their native attributes and reach the
  native control. Custom controls without one render a hidden input carrying `name` and the value
  so native forms, `FormData` and Server Actions see it.
- `invalid?: boolean` sets `aria-invalid` and `data-invalid`. It is the only way to show an error
  state; no `error`/`status` props.
- Inside `<Field>`, controls read `id`, `aria-describedby`, `invalid`, `disabled` and `required`
  through `useFieldControl`, so the label, hint and error are associated without wiring. A prop
  passed directly wins over the Field.
- Uncontrolled controls return to `defaultValue` on the form's `reset` event. Custom controls do
  it with `useFormReset` and the `reset` returned by `useControllableState`; also drop any typing
  draft.

## State in the DOM

- Visual state is exposed as `data-*` (`data-size`, `data-state="open"`, `data-invalid`,
  `data-disabled`) and styled from CSS; no modifier classes.
- ARIA state (`aria-expanded`, `aria-checked`, `aria-pressed`) is always set as well; `data-*`
  never replaces it.

## Deviations

Components not listed comply on the points checked (props, callbacks, sizes, Field integration,
form participation, reset).

| Component                                                        | Deviation                                                                       | Resolution                                                                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 13 value components (list above)                                 | Call `onChange(value)`                                                          | `onValueChange` added; alias removed in 1.0                                                        |
| RadioGroup                                                       | Takes `label`, `description` and `error` itself instead of sitting in a `Field` | Kept: a radio group is labelled by its `<legend>`                                                  |
| ToggleGroup                                                      | No `name` or `Field` integration                                                | Kept: it is a toolbar of actions, not a form value; use SegmentedControl or checkboxes for a value |
| Switch                                                           | `required` is only announced; a `<button>` can't block submission               | Kept; use a Checkbox for "must accept"                                                             |
| ColorPicker, ColorArea, ColorSwatchPicker                        | Don't read `useFieldControl`                                                    | Phase 3 (Forms, colour)                                                                            |
| ColorField                                                       | Reset only restores `defaultValue` when one is given                            | Kept; give it a `defaultValue` inside resettable forms                                             |
| Checkbox, Radio, Slider, Textarea, Progress (linear), FileUpload | No `size`                                                                       | Phase 3, only where a size changes the hit area or density                                         |
| Rating                                                           | `size: 'md' \| 'lg'` (no `sm`: touch target)                                    | Kept                                                                                               |
| Chip, Switch                                                     | No `lg`                                                                         | Kept                                                                                               |
| Kbd                                                              | `size: 'sm' \| 'md'`                                                            | Kept; inline with text                                                                             |
| Avatar                                                           | `AvatarSize` adds `xs`                                                          | Kept; avatars sit inline with small text                                                           |
