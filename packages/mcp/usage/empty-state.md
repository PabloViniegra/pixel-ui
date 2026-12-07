Use when a list, table, search or dashboard area has nothing to show yet: first run, no results, cleared inbox.

- Say what is missing in `title` and what to do next in `description`; put the next step as a `Button` in `children` (one primary at most).
- `icon` is decorative and hidden from screen readers; use a `@pablo-v/pixel-icons` icon that matches the content.
- Set `headingLevel` to fit the surrounding outline. Use `bordered` when the empty region needs a visible boundary, such as inside a page section.
- For loading use `Skeleton`; for errors use `Alert`.
