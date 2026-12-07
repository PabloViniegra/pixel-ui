# Deploy console

Live view of a deploy: state badge, segmented progress, a `Timeline` of steps and the build output streaming into a `Terminal`.

- Append to `logs` as lines arrive; `Terminal` follows the newest line while the reader stays at the bottom. Give each line a stable `id`, a `level` and a pre-formatted `time`.
- Put the run state in the terminal `status` as a `Badge`; `dot="pulse"` only while the deploy is running.
- `Progress` without `value` is indeterminate: use it until the number of build steps is known.
- One primary action that matches the state: Cancel while running (`variant="danger"`), Redeploy once finished.
- `Grid minChildWidth` stacks the timeline above the terminal on narrow screens without media queries.
