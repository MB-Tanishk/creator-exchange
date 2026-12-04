# Development roadmap

Proposed execution plan for the India-first mobile web app. Start implementation after owner approval of the Phase One scope and stack. Approve platform and funding decisions before external reward launch.

| Phase | Build | Exit criteria |
| --- | --- | --- |
| 0 · Scope review | Approve stack, three-provider pilot and owners for engineering, product and moderation. Track network and funding decisions | Owner records accepted decisions in D-03, D-04 and D-06 as applicable to each release |
| 1 · Foundation | Next.js App Router, React and TypeScript modular monolith. Supabase PostgreSQL and Auth, local CLI and Docker, SQL migrations, generated types, env template, CI and staging. Use Tailwind CSS and evaluate shadcn/ui | Local setup runs from documented steps, migrations apply from empty, email verification works and permission tests pass |
| 2 · Discovery and listings | Mobile onboarding, profiles, category and language filters, public-link listing flow, reporting and basic moderation. Pilot candidates are Instagram, Facebook and YouTube | Members can list and discover supported public posts. Ownership, URL validation, filters and moderation pass acceptance tests |
| 3 · Credits | Wallet history, one-time welcome grant, immutable ledger, reconciliation and internal payout tests on real PostgreSQL | Concurrent retries issue a single grant or payout and balances cannot go negative |
| 4 · Optional account connections | Develop and review Instagram professional-account linking. Evaluate Facebook Page linking as a separate feature | Approved scopes, consent, disconnect and deletion work with eligible test accounts |
| 5 · Reward rollout decision | Resolve D-04 and D-06. Build the claim approval and atomic payout flow only for an approved platform/action combination | Approved verification identifies the individual action, duplicate and self-rewards fail, and each eligible like or share pays exactly 2 coins |
| 6 · Invite-only beta | Launch public-link discovery after moderation, privacy, backup restore and pilot readiness checks. Enable rewards only if Phase 5 passed | Owner signs off on pilot targets, support ownership and incident handling |
| 7 · Expansion | Evaluate Snapchat, Threads and LinkedIn next, then the backlog and regional candidates | Each platform meets its applicable public-link, account-linking and reward criteria |

Phase 4 can proceed in parallel with wallet work. Phase 6 discovery can proceed while reward eligibility is under review. Proposed testing is Vitest and Playwright with PostgreSQL integration coverage. App hosting remains an implementation decision. See the [decision log](16-decision-log.md), [platform rollout](17-social-platform-rollout.md) and [Meta app setup](18-meta-app-setup.md).

Oracle deployment is on hold while the owner resolves account setup. Local Phase Two includes profiles, supported post submissions, status management and filtered discovery. Local listing reporting and admin moderation are also available. Hosted rollout is pending.

Local Phase Three includes verified-account welcome issuance, wallet history and balance reconciliation. Member-to-member transfers remain pending the approved reward and funding rules.

The local pilot now includes draft publication, assigned moderation and internal wallet settlement. See [pilot readiness](20-pilot-readiness.md) for the hosted release gates. The app now supports invite acceptance and an invite-only sign-in mode. Meta account linking, external reward claims, live beta enrollment and platform expansion remain gated by credentials, approved product decisions and provider review.

The workspace now ships a responsive navigation, profile, listings, discovery, wallet and moderation interface. Hosted Supabase contains the pilot schema and has public signup disabled. Live app hosting and cohort enrollment are pending.
