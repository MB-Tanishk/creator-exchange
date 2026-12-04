# Testing and acceptance criteria

Proposed tooling is Vitest for rule and integration tests and Playwright for browser workflows. Run accounting and authorization integration tests with PostgreSQL and deterministic test data.

| Coverage | Acceptance evidence |
| --- | --- |
| PR-01 · Onboarding | Verified member can onboard and toggle public visibility. A private profile is absent from public reads |
| PR-02 · Discovery | Filters return eligible campaigns only. Stable pagination yields no duplicates |
| PR-03 · Campaigns | Under the current interpretation, publication leaves the owner balance unchanged |
| PR-04 · Tasks | Self-rewards and duplicate actions fail. Each eligible like and share pays exactly 2 points |
| PR-05 · Credits | Signup retries issue exactly one 100-point grant. Concurrent payouts cannot overspend. Ten eligible likes reduce 200 coins to 180 and credit participants a total of 20 |
| PR-06 · Moderation | Members cannot access staff endpoints. Staff actions require reasons and appear in audit logs |
| API retries | Same key and request returns the committed response. Same key and different request returns conflict |
| Recovery | Concurrent claim approvals produce one payout. Notification retry does not duplicate wallet posts |
| Accessibility | Core flows work with keyboard, visible focus, readable contrast and mobile viewport |
| Operations | Reconciliation flags a deliberately mismatched projection. A restore preserves financial history |

Test a complete workflow from two separate accounts and a staff session. Include denial paths for suspended accounts and forged ownership. Require core CI tests and documented beta exit criteria before inviting users.

Phase One database coverage runs with `npm run db:test`. It exercises identity provisioning, account isolation, staff-role isolation and suspension in local PostgreSQL. The local email sign-in check is documented in the [README](../README.md).

The discovery migration adds PostgreSQL checks for canonical link constraints, duplicate submissions by the same owner, account verification, cross-account ownership, profile visibility, listing removal and suspended-account isolation.

The wallet suite checks confirmed and deferred signup grants, repeat confirmation, balanced postings, reconciliation, owner isolation and denial of direct ledger writes.

Pilot workflow coverage includes drafts, assigned moderation, and balanced two-coin settlement with duplicate, self-reward and insufficient-balance checks. Magic-link smoke checks cover the cooldown response and confirm that a rejected resend preserves the previous link.

Invite-only beta smoke coverage uses an isolated local Supabase project with public signup disabled and a synthetic test email address. Verify that a GET of the invite page leaves the invitation available, confirmation establishes a verified session, replay fails, and the welcome grant is issued once.

Run `npm run test:auth` with Docker to exercise the production build against a disposable Supabase stack on ports 55400 and 55420–55425. It verifies canonical loopback URLs, email resend and callback, HttpOnly session cookies, parallel token refresh, app and Auth restarts, temporary Auth outage without session loss, and explicit sign-out without revoking a second browser session. The fixture uses a short token lifetime to trigger refresh and keeps production token settings separate.

The Auth proxy forwards rotated cookies to the current render and the browser. An Auth dependency error returns a retry state and a 503 on protected APIs. The regression suite stops the isolated Auth service to verify that this does not clear the session. A verified session survives the app restart and works again when Auth returns.
