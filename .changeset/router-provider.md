---
"@pablo-v/core": minor
"@pablo-v/react": minor
"@pablo-v/link": patch
"@pablo-v/card": patch
"@pablo-v/breadcrumb": patch
"@pablo-v/navbar": patch
"@pablo-v/pagination": patch
"@pablo-v/sidebar": patch
"@pablo-v/mcp": patch
---

Add `RouterProvider`: wrap the app once with your router's `navigate` (Next.js `router.push`, React Router `useNavigate()`) and plain clicks on `Link`, `CardLink`, `BreadcrumbItem`, `NavbarLink`, `NavbarMenuLink`, `SidebarItem` and `Pagination` links navigate client-side. Modified clicks, other origins, new-tab targets and downloads stay with the browser.
