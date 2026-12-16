Use for compact interactive pills: filter toggles, tags the user can remove, selected values.

- Static status label: use `Badge`.
- Passing `selected` makes it a toggle button; passing `onRemove` adds the remove button. Leave both out for a static chip.
- For an exclusive choice use `SegmentedControl` or `RadioGroup`; a row of selectable chips means "any combination".
- Removing a chip (click, Backspace or Delete) moves focus to the next chip, or the previous one, in the same container. Long labels end in an ellipsis and show the full text on hover.
