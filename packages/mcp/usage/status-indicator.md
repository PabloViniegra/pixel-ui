Use for the state of a system, service or person shown as a shape plus a visible label: "Operational", "Degraded", "Offline", "Deploying".

- A short category tag or count: use `Badge`. A message the user must read or act on: use `Alert`.
- Always give a visible label. Without children, set `aria-label`; the indicator is then an image with that name.
- `tone` maps to state: `success` healthy, `warning` degraded, `danger` down, `accent` in progress, `neutral` paused or unknown. Each tone has its own shape, so do not restyle the shape colour-only.
- `pulse` only while the state is ongoing (deploying, recording); stop it once the state settles.
- Set `live` when the status changes in place and the change matters (a deploy finishing), so screen readers announce it. Do not set it on lists of many indicators.
