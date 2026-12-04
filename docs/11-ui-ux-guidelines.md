# UI and UX guidelines

Design a mobile-first application for frequent use. Prioritize finding relevant posts, checking engagement task status and understanding point movements.

| Screen | Primary interaction | Essential states |
| --- | --- | --- |
| Dashboard | Continue active work or create a campaign | New member, active, empty |
| Discover | Filter campaigns by category and language | Loading, no matches, expired between browse and start |
| Campaign form | Paste a post link and see the per-action coin cost before publishing | Draft, invalid URL, insufficient credit, pending review |
| Engagement task | Open original post and check reward status | Pending, rewarded, rejected with reason |
| Wallet | Read available points and history | Empty history, pending campaign, refunded, temporary read failure |
| Staff queue | Inspect case and record decision | Empty, assigned, conflict, denied |

Use a legible sans-serif with regional-script fallback, a consistent spacing scale, semantic text and surface colors, and status labels that work without color. Preserve keyboard navigation, visible focus, readable contrast and useful errors linked to fields. Avoid motion-dependent interactions. Use CSS logical properties and test long labels, regional text and small touch screens. Aim for WCAG 2.2 AA. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Proposed visual direction is understated and content-led. Confirm branding, language coverage and page layouts during scope review.
