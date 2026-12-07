# Login with two-factor code

Two-step sign-in: email and password, then a 6-digit authenticator code in a `PinInput`.

- One card, one step at a time. Keep the password and code steps as separate forms so Enter submits the step in view.
- `PinInput` submits from `onComplete`; the Verify button covers people who paste or use assistive tech. Clear the code after a wrong attempt so the next one starts at the first cell.
- Show credential errors in an `Alert` above the fields (they are not about one field); show code errors through `Field error`.
- `autoComplete="username"` on the email and the default `current-password` on `PasswordInput` let password managers fill both.
- Always offer a way out of the code step: Back and a recovery-code link.
