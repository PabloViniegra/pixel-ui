Use for read-only source code, commands or config the user reads or copies: install commands, API examples, generated snippets.

- Inline code inside a sentence: use `<code>` in `Text`. A shortcut: use `Kbd`. Editable code: a `Textarea` with a monospace class.
- Pass the text as `code`, never as children; the copy button copies exactly that string.
- Set `title` to the file name when the code belongs to one, and `language` for snippets readers may need to tell apart.
- `lineNumbers` for long listings people refer to by line; `startLine` for excerpts so numbers match the source.
- `highlightLines` marks lines with `<mark>`; mention in the surrounding text why they matter.
- For long listings cap the height (`style={{ maxHeight: 320 }}` or a class): the code scrolls inside and the header with the copy button stays visible.
- Keep the default horizontal scroll for code; use `wrap` for prose-like text (logs, long URLs) where scrolling hides the point.
- No syntax colouring is built in. Plain text keeps the bundle small and contrast predictable.
