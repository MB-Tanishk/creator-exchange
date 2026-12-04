# Security, privacy and compliance

| Risk | MVP control |
| --- | --- |
| Account abuse | Verified email, rate limits, session revocation, review of suspicious signup and task-claim patterns |
| Access bypass | Server-side role and ownership checks, scoped staff queues, MFA for staff before beta |
| External link abuse | Allowlisted HTTPS platform hosts, validated canonical URLs, external-link labeling, no server fetching in MVP |
| XSS and CSRF | Escape user text, restrict rich content, apply CSRF protection and secure cookie settings |
| Credit farming | No self-rewards. Deduplicate underlying actions and make payouts idempotent |
| Sensitive data exposure | Limit collection to necessary account, profile and review data. Keep contact data private and redact logs |
| Data loss | Encrypted transport and storage, backups, tested restore and operational incident contacts |

Document data flows and vendors, collection purposes, retention periods, account export/deletion, complaint handling and incident procedures. Confirm age policy and how to handle minors before public signup. Review applicability and phased commencement of India’s data protection framework before launch. [DPDP Act commencement notification](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf), [DPDP Rules notification](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)

Review each supported platform's policies before enabling external rewards. A public counter change does not verify a specific member’s action. Enable a task only after its platform policy and verification method are reviewed. Platform credentials, cookies and unauthorized tokens are outside scope. [YouTube fake engagement policy](https://support.google.com/youtube/answer/3399767)
