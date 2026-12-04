# Credit economy

Use one integer balance per member. Coins, credits and points refer to the same internal unit.

| Event | Ledger posting | Unique business key |
| --- | --- | --- |
| Welcome grant | System issuance → new member, 100 coins | Account ID |
| Eligible like or share | Post owner → participant, 2 coins | Verified action identity |
| Other approved task | Post owner → participant, configured amount | Verified action identity |
| Correction | Compensating transfer with reason and reference | Correction ID |

Example: the owner starts at 200 coins and receives 10 eligible likes. Each transfers 2 coins to the participant, so the owner ends at 180 and participants collectively gain 20. The current interpretation assumes no separate publishing debit. Other task amounts are pending.

For a payout, lock the claim and both wallets in stable order, check eligibility and available balance, create balanced ledger entries and update the claim in one transaction. A duplicate action cannot transfer twice. If the owner has insufficient coins, issue no payout and keep balances unchanged. Before implementation, decide whether to reserve a campaign budget or pause unfunded tasks and how to handle already-started claims. Reconcile balances against ledger postings.

The local wallet issues the grant when Supabase Auth confirms an email. The migration also issues the same one-time grant to already verified accounts. PostgreSQL records the system debit and member credit and updates the available balance in one transaction. A unique operation and account key prevents duplicate issuance on confirmation retries. Wallet reads are private to verified, active owners. Operators can inspect `private.wallet_reconciliation` for differences between available balances and the ledger. This implementation supports welcome issuance. Campaign payouts and corrections require their own authorized commands and accounting tests.

The local transfer migration adds a private settlement routine that validates distinct active members, locks both wallets in stable order, and moves two coins in balanced postings. It deduplicates a verified action ID across both reward kinds and rejects reuse with changed transaction parameters. An insufficient balance rolls back the whole transfer. No product endpoint calls the routine. A future claim approval must verify the action and invoke settlement in the same transaction.
