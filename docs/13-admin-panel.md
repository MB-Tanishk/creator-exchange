# Admin panel

| View | Actions | Permission |
| --- | --- | --- |
| Campaign queue | Inspect content link, handle reported listings and record reasons | Moderator and above |
| Task disputes | Inspect task claim and decision history, flag abuse and escalate payout disputes | Moderator and above |
| Reports | Triage, assign, resolve or escalate with notes | Moderator and above |
| Accounts | Inspect necessary account context, suspend and revoke sessions, reinstate | Admin and above |
| Wallet incidents | Inspect ledger and reconciliation alerts, apply compensating entries | Admin and above |
| Staff permissions | Grant or revoke staff roles and audit changes | Super admin |

Record actor, target, outcome, reason, timestamp, and request ID for sensitive decisions. Restrict staff visibility into private task records by task need. Never expose session tokens or credential data. Show the credit effect before confirmation for financial corrections. Route appeals to a different reviewer where staffing permits. Surface backlog age, oldest unresolved reports and discrepancies. Log moderation effects in the same transaction as campaign or credit changes and deliver notifications via the outbox.

The local listing report queue is available to active admins and super admins. Members can report another member's active listing once. Staff can dismiss the report or remove its listing. The action requires a reason and records the actor, target and outcome in the same database transaction. Dispute handling, appeal routing and notifications are pending.

The local queue also supports audited assignments by admins. Active moderators can see and resolve only their assigned queue cases. Reassigning to the same moderator is idempotent. Task disputes, appeals and notifications remain separate from listing reports.
