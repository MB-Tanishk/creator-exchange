# Database schema

Logical PostgreSQL v0.1. Use UUID primary keys unless a composite key is listed, UTC timestamps, integer credits with bounded positive inputs, and storage constraints for invariants. FK means foreign key.

| Entity | Main fields and integrity |
| --- | --- |
| users | Same UUID as the linked Supabase auth user, account state and creation timestamp. Supabase Auth owns email and verification state |
| Supabase-managed auth schema | Supabase owns identity and session records. Link the application user to one Supabase auth user by unique ID |
| staff_roles | user FK, role, unique (user, role) |
| creator_profiles | user FK unique, handle unique, visibility, bio |
| platforms, categories, languages | unique code, display label, enabled |
| profile_categories, profile_languages | composite unique mapping of profile and taxonomy key |
| social_accounts | User and platform FKs, public URL, unique (user, platform, URL). Optional account linking adds unique (platform, provider account ID) and connection status. Store any required tokens in restricted server-side storage |
| campaigns (post listings) | owner FK, platform/category/language FKs, canonical URL, optional title, state, version, deadline, timestamps |
| engagement_task_claims | campaign/member FKs, task type, status, deduplication identity, timestamps. Final identity rules pending platform review |
| wallets | user FK unique, available >= 0 |
| wallet_transactions | operation type, business key unique, actor, campaign, related transaction, created_at |
| wallet_postings | transaction FK, account identifier, bucket, signed nonzero amount. Postings sum to zero per transaction |
| reports | reporter FK, target FK with exactly one target type, reason, status |
| moderation_logs, audit_logs | actor, target, reason, change summary, timestamp, append-only |
| idempotency_keys | scope, actor, client key, request hash, saved response, expiry, unique (scope, actor, client key) |
| outbox_events | event ID, type, payload, attempts, next attempt, delivery status |

Index campaigns on (status, category, language, created_at, id), plus owner and deadline lookup. Index task claims on (campaign, task type, status) and (member, created_at). Index postings by account and transaction, reports by (status, created_at), and pending outbox by next attempt. Use partial indexes for hot expiry and queue queries where useful.

Run writes under row locks and use a deferred constraint trigger or a controlled posting routine for balanced postings. Enforce ledger append-only with database permissions. Restrict cascading deletes for financial and moderation history. Use account de-identification where retention permits it. Additional task types require approved eligibility and reward settings.

The welcome-grant migration uses a unique `(kind, business_key)` operation key and one posting per transaction and wallet. A null posting account denotes system issuance. The private grant routine creates both postings and updates the balance in one transaction. Transfer metadata and reserved buckets are planned for later wallet operations.
