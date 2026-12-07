# @pablo-v/mcp

MCP server that teaches coding agents the PixelUI catalogue: which components exist, their typed
API, real usage examples and the design rules.

```bash
claude mcp add pixel-ui -- npx -y @pablo-v/mcp
```

Any other MCP client (stdio):

```json
{
  "mcpServers": {
    "pixel-ui": { "command": "npx", "args": ["-y", "@pablo-v/mcp"] }
  }
}
```

| Tool              |                                                                            |
| ----------------- | -------------------------------------------------------------------------- |
| `list_components` | The catalogue by category, with exported names and descriptions            |
| `get_component`   | Install, imports, typed API and examples for one or more components        |
| `list_patterns`   | Ready-made screens (sign-in with 2FA, settings, deploy console, analytics) |
| `get_pattern`     | One screen as complete, type-checked code plus the decisions behind it     |
| `get_guide`       | `setup`, `design`, `tokens`, `react-hook-form` or `tanstack-table`         |

The data is generated at build time from the packages' type declarations, their Storybook stories,
`DESIGN.md` and the README, so each release documents the component versions it shipped with.

The "when to use it" guidance is hand-written: one short file per component in `usage/<name>.md`.
Add one when you add a component; the build lists any that are missing.

Patterns live in `patterns/<id>.md` (title, one-line summary, notes) next to `patterns/<id>.tsx`;
integration guides in `guides/<topic>.md`, which pull in their examples with
`<!-- include: file.tsx -->`. The `.tsx` files are type-checked and rendered in tests against the
current components, so a breaking prop change fails the build instead of shipping stale recipes.
