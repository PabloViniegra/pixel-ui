Use to arrange content without writing layout CSS: `Stack` for rows and columns, `Grid` for equal columns, `Container` to cap and centre a page column.

- Gaps take spacing steps (`gap={4}` → `--pxl-space-4`), never pixel values, so everything snaps to the 4px grid.
- `Grid minChildWidth="12rem"` gives a responsive card grid without media queries; use `columns` only for a fixed count.
- Use `as` for the right semantics: `as="ul"` for lists (bullets and padding are reset), `as="main"`/`as="section"` for landmarks.
- Don't nest a `Container` inside another; put one per page section.
