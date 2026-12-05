# Pilot readiness

## Local verification

- Start local Supabase with `npm run db:start`, then start the Next.js app. Request a magic link and open it in the same browser from your configured email inbox. Check profile, draft publication, discovery filters, listing reports and the wallet welcome grant.
- Run `npm run db:test`, `npm run typecheck` and the production container build. Run `npm run test:auth` to exercise password signup through the signed Send Email Hook, verification resend, magic links and session recovery using a local SupermailBox test server. Check public, member and staff sessions. Test both an assigned and an unassigned moderator.
- Rehearse a local database restore into an isolated database and compare counts for accounts, listings and ledger entries. Run wallet reconciliation on the restored data. Keep actual hosted exports private and configure retention only after approval.

## Hosted pilot release gates

| Area | Release evidence |
| --- | --- |
| Hosting and email | Provision OCI or an owner-approved host, publish HTTPS, add the exact Supabase callback, verify the approved mail sender and finish a test login |
| Invite-only cohort | Set app invite-only mode and disable public signup in hosted Supabase. Install the invite template and test an invitation with an authorized recipient before enrolling the cohort |
| Privacy | Owner approves age eligibility, privacy and retention rules and the support contact before collecting beta data |
| Operations | Verify backups and a restore against the production-compatible stack, assign moderation and incident owners and review the reporting queue |
| Pilot scope | Confirm approved public-link providers, cohort size and pilot success criteria before enrollment |
| External rewards and connections | Release only after D-04 and D-06 and the applicable provider approvals. Link-only discovery can be piloted independently |

OCI billing setup and the public origin are pending. Meta account connections require developer app access, a public callback, and reviewed use cases and scopes. The private wallet transfer routine is exercised locally and has no live claim caller. Expansion providers require their own link, availability and policy review.

A local full database export was restored into a disposable PostgreSQL database on 3 December 2026. Account, listing, transaction and posting counts matched and the restored wallet reconciliation had zero differences. Two database sessions retried the same transfer during that rehearsal and the owner and recipient ended at 98 and 102 coins. A hosted restore drill remains part of the hosted release gates.

## Invite-only configuration

- Keep `APP_INVITE_ONLY=true` on the deployed app. Its sign-in form requests links for existing Supabase accounts only. Also turn off **Allow new users to sign up** in hosted Supabase Auth so direct API requests cannot create accounts. Leave the Email provider enabled so invited users can return with a magic link. Existing verified accounts remain eligible to sign in. Review the hosted user list before using it for a closed cohort. [Supabase Auth settings](https://supabase.com/docs/guides/auth/general-configuration)
- Set the hosted **Site URL** to the app's HTTPS origin without a trailing slash. Keep the exact `/auth/callback` URL in the redirect allowlist for regular magic links. In **Auth → Email Templates → Invite user**, copy [the invite template](../supabase/templates/invite.html) into the template body. Use the designated sender and disable link tracking in the email provider. [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates)
- Use the Supabase Auth dashboard to send invites to approved recipients. The invite opens `/auth/invite`. The recipient confirms it by clicking **Accept invitation**. The one-time token stays in the link fragment until the browser submits the form. Opening the page alone leaves the token unused.
- Before inviting the cohort, test unknown-email rejection at the Auth API, accepted invitation, existing-user magic link, replay rejection and one-time welcome issuance. Keep local development open for sign-up tests by leaving `APP_INVITE_ONLY=false` in the local app environment.

The local invite-only smoke test verified that the Auth API rejected public signup while the Email provider remained enabled. A synthetic invite opened in Chromium, accepted once and issued a single 100-coin grant. Reusing it failed, the invited member signed back in via magic link, and an uninvited address received no mail. On 4 December 2026, hosted Auth was configured with public signup disabled and Email enabled. The migration history matches the local pilot schema.

## Transactional email

- When using SupermailBox, set the Supabase Send Email Hook to `/api/auth/send-email` on the app's HTTPS origin. Configure the same signing secret in Supabase and the app. Keep the Email provider enabled. [Supabase Send Email Hook](https://supabase.com/docs/guides/auth/auth-hooks/send-email-hook)
- Supabase allows five seconds for the entire HTTP hook. The app gives SupermailBox up to 4.6 seconds, including at most one quick retry with the same idempotency key in transactional mode. Provider rejection and timeout surface as email delivery errors in the app. Logs record the failure category and provider HTTP status, when available.
- Verify production by sending an invitation to an approved test recipient, confirming the provider's delivery status, and opening the link from the inbox. Also request a password reset and verify that the email opens the password reset page.

On 5 December 2026, the hosted Send Email Hook was enabled and the HTTPS app accepted an empty signed probe. Live inbox delivery and cohort enrollment remain pending.
