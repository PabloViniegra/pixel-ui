Use to show a keyboard key or shortcut in text, menus and tooltips.

- Pass a combination as `keys={['Mod', 'K']}` so each key gets its own cap.
- Write modifiers as `Mod`, `Ctrl`, `Alt`, `Shift` and `Meta`: each shows the viewer's platform key, and `Mod` is ⌘ on Apple and Ctrl on Windows and Linux. Bind the same shortcut to `metaKey` on Apple and `ctrlKey` elsewhere.
- Symbols such as ⌘, ⌥ and ⌫ get a spoken name automatically; do not add an `aria-label`.
- Server-rendered markup shows the Windows/Linux keys and switches after hydration on Apple devices.
- It only displays the shortcut; binding the keys is up to you.
