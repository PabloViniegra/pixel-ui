# Contributing to PixelUI

## Adding a component

```bash
pnpm new:component tooltip --category Overlays --description "Pixel tooltip with stepped reveal"
pnpm install
```

This creates `packages/tooltip` at version `0.0.0` with a component, stylesheet, story, test,
README and CHANGELOG, and registers it in the root `tsconfig.json` and in `@pablo-v/react`.
Then add a changeset (`minor`) so its first release is `0.1.0`.

## Component checklist

- [ ] Props extend the native element (`ComponentPropsWithRef<'button'>`) and spread `...rest`.
- [ ] Props, callbacks and sizes follow [API_CONTRACT.md](API_CONTRACT.md) (`value`/`defaultValue`/`onValueChange`,
  `open`/`defaultOpen`/`onOpenChange`, `size: PixelSize`, `invalid`, Field integration).
- [ ] State and variants are exposed as `data-*` attributes; CSS styles those, not extra classes.
- [ ] Class names are `pxl-<component>` / `pxl-<component>__<part>` (BEM-ish).
- [ ] Only `--pxl-*` tokens in CSS; component-private variables are prefixed `--_`.
- [ ] Rounded corners via `--pxl-radius-*`; elevation via `--pxl-shadow-sm|md`, only as hover/float feedback.
- [ ] Movement uses `--pxl-ease-spring` or `--pxl-ease-out`; `steps()` is reserved for frame-by-frame identity motion: the loader, ScrambleText, the terminal cursor, the PixelTransition dissolve and animated PixelIcons.
- [ ] Works with `prefers-reduced-motion` (handled globally by `@pablo-v/tokens/motion.css`;
  JS animations use `usePrefersReducedMotion`).
- [ ] Correct role, accessible name and keyboard support; `pnpm test:stories` passes (axe
  WCAG 2.2 AA, contrast in both themes, 320px reflow, reduced motion).
- [ ] Overlays and pickers have a keyboard-only `KeyboardOpen` story that leaves them open;
  native-only keys (Escape on `<dialog>`, Shift+F10) go in a `*.browser.test.tsx`. See the
  Accessibility page in Storybook for the manual screen reader checklist.
- [ ] Story sets `parameters.pixelui` from `package.json` so the version badge shows.
- [ ] Tests cover behaviour, not markup.

## Changesets

| Change                                                           | Bump    |
| ---------------------------------------------------------------- | ------- |
| Bug fix, visual polish that keeps the API                        | `patch` |
| New prop, variant or component                                   | `minor` |
| Renamed/removed prop, changed default, changed `data-*` contract | `major` |

While a package is `0.x`, breaking changes go in `minor`.
