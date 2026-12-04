# System architecture

Phase One uses a modular monolith with Next.js App Router, React and TypeScript, Supabase PostgreSQL and Supabase Auth, with Docker for local development. The app shell uses Tailwind CSS. shadcn/ui remains a candidate for later screens. Use versioned SQL migrations and generated database types. Evaluate an ORM if it improves transaction and migration ergonomics. Apply server ownership and staff checks and row-level security on tables exposed through the Supabase Data API. PostgreSQL owns durable state and correctness.

| Module | Owns | Interaction |
| --- | --- | --- |
| Identity | Sessions, authorization, account status | Shared authorization policy at service boundaries |
| Creator directory | Profiles, taxonomy and search | Provides filter metadata and public profile reads |
| Campaigns | Listing lifecycle and engagement task claims | Calls wallet service within the same database transaction |
| Credits | Accounts and immutable points postings | Exposes welcome grant, owner-to-participant transfer and correction operations |
| Trust and safety | Queues, reports, decisions and audit | Calls campaign and credit commands with staff authorization |
| Notifications | Delivery and retries | Consumes durable outbox records after commit |

Browser → Next.js routes and handlers → application services → PostgreSQL. A scheduled worker processes expiry and the outbox using bounded retries, deduplication and dead-letter handling. Authorize every mutation in its service so UI, worker and admin entry points apply the same rules. Use PostgreSQL for initial jobs. Redis, object storage and external analytics remain conditional on actual requirements.

Keep development, staging and production isolated. Deploy migrations before features depend on them and prefer backward-compatible schema changes. Track request errors, queue age, moderation backlog and ledger reconciliation. Back up PostgreSQL and rehearse restore before beta.
