Use for a small dot-matrix display: a status glyph, a brand mark, an empty-state illustration or a short looping animation.

- Draw from rows of characters: `.` is off, `1`–`9` dim to bright, anything else fully lit. A template literal is trimmed per line, so mark leading off cells with `.`.
- `frames` animates at `interval` ms; reduced motion shows the first frame, so make it a complete picture on its own.
- It is decorative unless you pass `label`. For a loading state use `Loader`; for numbers over time use `Sparkline`, `BarChart` or `Heatmap`.
- Without `tone` it takes the current text colour, so it follows the surrounding text.
