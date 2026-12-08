# Two-factor setup with a QR code

Enrolment screen for an authenticator app: a `PixelQR` with the `otpauth://` URI, the same secret as a copyable setup key, and a `PinInput` that confirms the first code before turning it on.

- Build the URI as `otpauth://totp/<issuer>:<account>?secret=<base32>&issuer=<issuer>`, URL-encoding the label and issuer. Generate the secret on the server and confirm the code there.
- Always show the setup key next to the QR code, grouped in fours, with a `CopyButton`: some people cannot scan.
- Turn 2FA on only after a correct code. Clear the `PinInput` after a wrong one so the next attempt starts at the first cell, and mention the phone clock, the usual cause.
- After enabling, show recovery codes on the next screen; this pattern stops at verification.
- For the sign-in side of the same flow, see the `login-2fa` pattern.
