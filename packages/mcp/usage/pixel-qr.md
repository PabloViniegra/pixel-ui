Use to hand a URL or secret to a phone: two-factor setup (`otpauth://` URIs), device pairing, sharing a link.

- `label` is required; say what scanning does, e.g. "QR code to add Acme to your authenticator app".
- Always offer the same value as text next to it (a setup key with `CopyButton`, or the link) for people who cannot scan.
- It stays dark on white in both themes, because many scanners cannot read inverted codes. Keep the default `margin` of 4 modules unless the code sits on its own white card.
- Keep `size` at 160px or more for long values; raise `level` to `Q` or `H` only when the code may be printed or partly covered.
- Values over ~2.9 KB do not fit and throw a `RangeError`; encode a short link instead.
