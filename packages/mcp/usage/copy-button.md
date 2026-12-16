Use to copy a value to the clipboard: install commands, API keys, URLs, IDs.

- Without children it is icon-only; give it a specific `label` such as "Copy API key".
- It announces `copiedLabel` through a live region and shows a check for `timeout` ms (a labelled button also swaps its text for `copiedLabel` while keeping its accessible name); don't also fire a toast.
- Without the Clipboard API (plain-HTTP pages) it falls back to the browser's copy command. If the write is refused it shows a cross with `errorLabel` and announces it; use `onCopyError` to offer a fallback such as selecting the text. Repeat copies are announced again.
- Use `variant="ghost" size="sm"` next to code and inside inputs; the default is `secondary`.
