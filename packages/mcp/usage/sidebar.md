Use as the primary navigation of an application shell with many destinations.

- A marketing site or an app with a handful of top-level pages: `Navbar`. A temporary side panel: `Drawer`.
- Structure: `SidebarHeader` (brand, `SidebarToggle`), `SidebarContent` with `SidebarGroup`s of `SidebarItem`s, then `SidebarFooter` (account).
- For phones, wrap the shell in `SidebarProvider` and put a `SidebarTrigger` in the page header: below 768px the sidebar slides in over the page and closes on Escape, an outside press or a choice. Do not collapse it with `matchMedia` after hydration; the layout jumps.
- Give every `SidebarItem` an `icon`, since the collapsed rail shows only icons. Mark the current page with `current`.
- `SidebarItem` is a link with `href` and a button without it. Give `SidebarContent` an `aria-label`.
- Links navigate client-side inside a `RouterProvider` (see the setup guide).
