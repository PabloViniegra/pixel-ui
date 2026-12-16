---
"@pablo-v/sidebar": minor
"@pablo-v/mcp": patch
---

Add `SidebarProvider` and `SidebarTrigger`: inside the provider, the sidebar becomes an off-canvas panel below 768px, opened by the trigger and closed by Escape, an outside press, leaving it with Tab or choosing an item. CSS picks the mode, so server-rendered markup does not shift. Without the provider nothing changes.
