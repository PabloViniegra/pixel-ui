Use to copy a value to the clipboard: install commands, API keys, URLs, IDs.

- Without children it is icon-only; give it a specific `label` such as "Copy API key".
- It announces `copiedLabel` through a live region and shows a check for `timeout` ms (a labelled button also swaps its text for `copiedLabel` while keeping its accessible name); don't also fire a toast.
- The Clipboard API needs a secure context (HTTPS or localhost); on failure it shows a cross with `errorLabel` and announces it; use `onCopyError` to offer a fallback such as selecting the text.
- Use `variant="ghost" size="sm"` next to code and inside inputs; the default is `secondary`.
