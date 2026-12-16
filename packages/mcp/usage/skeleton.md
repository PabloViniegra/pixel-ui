Use as a placeholder that mirrors the layout of content that is about to load: rows, cards, avatars, paragraphs.

- Unknown layout or a short wait: `Loader`. Measurable progress: `Progress`.
- Match the real content's size and shape (`lines` for paragraphs, `radius="full"` for avatars) so nothing jumps when it arrives.
- Place `lines` inside the element the text will occupy (a title, a cell, a description): each line takes that element's line-height, so the placeholder is exactly as tall as the text. Size controls with their tokens (`height="var(--pxl-size-sm)"` for a small button).
- Use it for a first load. On a refresh, keep the current content on screen with `aria-busy` and a pending button instead of swapping back to placeholders.
- It is decorative: mark the loading container with `aria-busy`.
