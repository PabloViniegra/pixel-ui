Use for decorative or secondary content that loops horizontally: logo strips, announcements, tickers.

- Never put essential information or the only copy of a control in it: content moves and stops entirely under reduced motion (it becomes scrollable and the pause button hides).
- It shows a pause/play button by default, as moving content that lasts over 5s needs one (WCAG 2.2.2). Set `controls={false}` only when your own visible button drives `paused`.
- Keep `pauseOnHover` on so people can read and click. The strip is focusable and also pauses while focused or tapped.
- Pass `pauseLabel` and `playLabel` to translate the button. Read or control the state with `paused`, `defaultPaused` and `onPausedChange`.
- `duration` is seconds per loop; raise it for long content so it stays readable.
- Children render twice (the copy is `aria-hidden` and inert), so avoid `id` attributes inside.
- Give it `role="region"` and an `aria-label` that names the content, e.g. "Customer logos".
