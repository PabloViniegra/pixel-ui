Use for a featured image whose arrival is worth a moment: hero art, a cover, a profile header.

- Not for lists, thumbnails or galleries with many images; use a plain `<img>` there. A few per page at most.
- Always set `width` and `height` (or an aspect ratio) so the layout does not shift, and a real `alt` (or `""` if decorative).
- `dither="mono"` or `"accent"` keeps the image as a two-colour Bayer dither in the theme colours: an illustration style for covers and empty states, not for photos people need to read in detail. Cross-origin images need CORS headers to dither; otherwise the plain image is shown.
