Use for choosing files by drag and drop or the system picker.

- It selects and validates files; it does not upload them. Send the `File[]` from `onValueChange` yourself and show transfer progress with `Progress`.
- Declare limits with `accept`, `maxSize` (bytes) and `maxFiles`, and say them in `hint` so users know before they try.
- Make `accept` match the `hint` exactly. A wildcard such as `image/*` also admits WEBP, GIF, SVG or HEIC; to allow only PNG, JPG and PDF use `accept="image/png,image/jpeg,application/pdf"`. Rules are comma-separated MIME types (`image/png`), MIME wildcards (`image/*`) or extensions (`.pdf`), and a file passes if it matches any of them.
- These checks are a convenience for the user, not a security boundary: the MIME type comes from the browser and the extension from the file name. Validate type and size again on the server.
- Refused files are listed automatically; use `onReject` or `rejectionMessage` to customise the feedback. Each `FileRejection` carries the `file` and a `reason`: `'type'` (fails `accept`), `'size'` (over `maxSize`) or `'count'` (beyond `maxFiles`).
- Set `multiple` to accept more than one file.
- Pass `name` to submit the kept files with a native form or a Server Action (`formData.getAll(name)`); `required` needs at least one. Pass `form` with the form's id when the drop zone sits outside it. Inside a `Field` it takes the label and error.
- In non-English UIs, set `label`, `listLabel` and `removeLabel`, a function that builds each remove button's name from the file name (``(name) => `Quitar ${name}` ``).
