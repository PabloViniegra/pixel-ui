# Settings page with sidebar

Application shell with a collapsible `Sidebar` and a settings form grouped into titled sections of `Field`s and `Checkbox`es, saved with feedback in a toast.

- `Sidebar` is the app's primary navigation; mark the open page with `current` and give every item an icon for the collapsed rail.
- One `Field` per control, a visible label on each, and helper text in `description`. Read-only values stay as `Input readOnly`, not plain text, so they can be copied.
- Group related settings under `Heading level={2}` sections separated by a non-decorative `Separator`.
- Choices applied by Save are `Checkbox`es, which submit with the form (`data.has(name)`). Use `Switch` only for a setting that applies the moment it is toggled, outside a save form.
- Confirm a save with `toast.success`; mount `Toaster` once at the app root (shown inline here to keep the example whole).
