Use for decorative or secondary content that loops horizontally: logo strips, announcements, tickers.

- Never put essential information or the only copy of a control in it: content moves and stops entirely under reduced motion (it becomes scrollable).
- Keep `pauseOnHover` on so people can read and click. The strip is focusable and always pauses while focused or tapped.
- If the content informs and moves for more than 5s, add a visible pause button wired to `paused` (WCAG 2.2.2).
- `duration` is seconds per loop; raise it for long content so it stays readable.
- Children render twice (the copy is `aria-hidden` and inert), so avoid `id` attributes inside.
- It is focusable, so give it `role="region"` and an `aria-label` that names the content, e.g. "Customer logos".
