Use for a small set of peer items that share one slot and are browsed in sequence: feature highlights, a product's photos, onboarding steps.

- Content people need to compare or must not miss belongs in a list or grid, not behind slides. Keep it to a handful of slides.
- Give it an `aria-label`. Each child becomes a slide named "2 of 4"; change `slideLabel` for other languages, along with the button labels.
- `value`/`onValueChange` is the slide index. Previous/next stop at the ends unless `loop` is set.
- Swipes and keyboard scrolling are native (scroll snap); the carousel adopts the slide they land on.
- Slides out of view are `inert`, so their links and buttons are skipped by Tab and screen readers.
- `autoplay` (ms) adds a pause/play button, pauses on hover, stops for good once focus enters (only the play button restarts it, as WAI-ARIA asks), and starts paused under reduced motion. While it runs, the current indicator fills over the slide's time. Avoid it unless the slides are secondary.
- Every slide takes the full width of the carousel; size slides through their content.
