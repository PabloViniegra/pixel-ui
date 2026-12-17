Use for one-time codes and PINs of known length.

- Passwords or codes of unknown length: `Input`.
- Submit from `onComplete` so the user does not need a separate button press; set `length` to the real code length.
- `mask` for PINs and other secrets; `type="alphanumeric"` when the code has letters.
- SMS and email codes autofill into the first cell (`autoComplete="one-time-code"`) and spread across the rest. For a PIN the user remembers, pass `autoComplete="off"` so password managers stay out.
- `required` blocks native form submission until every cell is filled. `disabled` leaves the value out of the form.
- Wrap it in `Field` for the label and error, and set `autoFocus` when it is the only control on the screen.
- Disable it while a code is verified and clear `value` when it is rejected: focus returns to the first cell on its own.
