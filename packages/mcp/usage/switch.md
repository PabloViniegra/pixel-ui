Use for a setting that turns on or off and takes effect immediately: notifications, dark mode, a feature flag.

- A choice applied only when a form is submitted, or selecting items in a list: `Checkbox`.
- Pass `label`, or `aria-label` when the visible label lives elsewhere. Label the setting itself ("Email alerts"), not the state ("On").
- Use `checked` with `onCheckedChange`. Pass `name` (and `value`, default `'on'`) to submit it with a form while it is on, like a checkbox.
- Inside a `Field` it takes the label, description and error. `required` is only announced; for "must accept" use a `Checkbox`.
