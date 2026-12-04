# Architecture and product decision log

| ID | Status | Decision or question |
| --- | --- | --- |
| D-01 | Confirmed by owner | Open project with no cash charges, subscriptions or paid tiers. Members list already-published public posts and earn points from eligible tasks on other members’ posts |
| D-02 | Confirmed by owner | Start each user at 100 coins. Each eligible like or share transfers 2 coins from the post owner to the participant |
| D-03 | Approved for Phase One, 3 December 2026 | Modular monolith with Next.js App Router, React and TypeScript, Supabase PostgreSQL and Supabase Auth, SQL migrations and generated types. Confirm hosting and whether an ORM is needed |
| D-04 | Open | Review the proposed Instagram, Facebook and YouTube public-link pilot in the [platform rollout](17-social-platform-rollout.md). Approve policy and verification per rewarded action |
| D-05 | Open | Define other task types, reward amounts, eligibility and claim limits |
| D-06 | Open | The 200 → 180 example is documented without a publication debit. Confirm whether the earlier 25-coin rule is removed or becomes a minimum balance or reserve. Decide payout caps and low-balance handling |
| D-10 | Open | Confirm the license for the open project |
| D-07 | Open | Confirm policies for duplicate links, removed posts and disputed actions |
| D-08 | Open | Confirm age policy, privacy and retention before beta enrollment |
| D-09 | Open | Set beta targets for active members, first task completion, repeat listings and moderation workload |

Record the approver, date and rationale for accepted decisions. Update linked product, wallet, API and testing docs together when terms change.

Phase One implementation was approved by the project owner on 3 December 2026. Supabase provides Auth and PostgreSQL for the initial foundation. Hosting and the platform and funding decisions remain open.

Hosting proposal under D-03 is documented in the [Supabase and Oracle Cloud plan](19-hosting-plan.md). The initial identity migration was applied to the hosted Supabase project on 3 December 2026. OCI provisioning remains pending.

On 4 December 2026, the hosted Supabase project was configured for closed signup and brought through the pilot migrations. OCI provisioning, the public origin and delivery configuration remain pending.
