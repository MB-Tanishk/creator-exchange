# API specification

Proposed HTTP JSON endpoints under /api/v1. Member routes use server-validated sessions. Browser mutations use CSRF protection. Currency values are integer points.

| Method and path | Access | Contract |
| --- | --- | --- |
| GET /me | Verified active member | Own account ID, email and staff roles. Returns 401 without a verified session, 403 for suspended accounts and 503 when account data is unavailable |
| PATCH /me/profile | Owner | Update profile and preferences |
| GET /posts | Member | Cursor, platform and optional category → active listings |
| POST /posts | Member | Public URL, platform and optional title → draft |
| POST /posts/{id}/publish | Owner | Publish draft. Any minimum balance or reserve rule remains open |
| POST /posts/{id}/actions | Owner | Pause, resume or remove an existing listing |
| POST /posts/{id}/task-claims | Eligible member | Task type → claim ID and state, subject to approved verification |
| GET /me/task-claims | Member | Own task history with reward status |
| GET /wallet | Verified active owner | Available points as an integer |
| GET /wallet/transactions | Verified active owner | Latest 20 wallet entries with ID, signed amount, kind and timestamp. Cursor pagination is planned for larger histories |
| POST /reports | Member | Target, reason and optional details → report |
| GET /staff/queue | Staff | Authorized reports and disputed claims |
| POST /staff/decisions | Staff | Target, expected state, decision and reason |
| POST /staff/wallet-corrections | Admin | Account, amount, direction, reason and incident reference |

Use scoped Idempotency-Key on mutation POSTs and commit saved responses with the business operation. Return 409 for insufficient points, invalid transitions and key reuse with a different payload. Return 422 for invalid fields and 429 for throttling. Only an approved server-side workflow can accept a claim or award points.

The local pilot implements `GET /posts` with platform, category (niche), language and cursor filters and `PATCH /me/profile` for replacing editable profile settings. Both use the same queries and validation as the workspace. Profile requests require the app origin and JSON fields `display_name`, `niche`, `language` and `is_public`. Listing creation, actions and reports are available in the workspace through authenticated server actions. Their proposed JSON contracts remain pending.
