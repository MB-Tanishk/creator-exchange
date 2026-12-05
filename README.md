<p align="left">
  <img src="public/likeitout-logo.png" alt="Like It Out" width="220" />
</p>

Like It Out is a proposed India-first, mobile-first community for creators to list already-published posts and earn internal points for eligible engagement with other members’ posts. The project is open and free to use, with no cash charges or subscriptions. Each new user receives 100 coins. Each eligible like or share transfers 2 coins from the post owner to the participant.

Phase One foundation · Started 3 December 2026

## Preview

![Like It Out Hero & Live Discovery Feed](docs/images/hero-preview.jpg)

![How Like It Out Works](docs/images/workflow-preview.jpg)

![Transparent Coin Economy & Security Commitments](docs/images/coin-economy-preview.jpg)

| Area | Documents |
| --- | --- |
| Research | [Market research](docs/01-market-research.md), [Competitor analysis](docs/02-competitor-analysis.md) |
| Product | [PRD and permissions](docs/03-product-requirements.md), [Business model](docs/04-business-model.md), [User journeys](docs/05-user-journey.md), [Feature specification](docs/06-feature-specification.md) |
| Engineering | [Credit economy](docs/07-credit-economy.md), [Architecture](docs/08-system-architecture.md), [Database](docs/09-database-schema.md), [API](docs/10-api-specification.md) |
| Experience and operations | [UI/UX](docs/11-ui-ux-guidelines.md), [Security and compliance](docs/12-security-and-compliance.md), [Admin](docs/13-admin-panel.md) |
| Delivery | [Roadmap](docs/14-development-roadmap.md), [Testing](docs/15-testing-strategy.md), [Decision log](docs/16-decision-log.md) |
| Integrations | [Social platform rollout](docs/17-social-platform-rollout.md), [Meta app setup](docs/18-meta-app-setup.md) |
| Hosting | [Supabase and Oracle Cloud plan](docs/19-hosting-plan.md) |
| Pilot | [Pilot readiness](docs/20-pilot-readiness.md) |

Review the decision log before implementation. When a rule changes, update its owning document, affected contracts, acceptance criteria, and decision record together. Use [AGENTS.md](AGENTS.md) for repository-wide engineering guidance.

## Local development

Use Node.js 22 or newer and a running Docker daemon. The local startup command runs the database, Auth and API for Phase One.

1. Run `npm ci` and `npm run db:start`.
2. Copy `.env.example` to `.env.local`. Copy the local publishable key from `npx supabase status` into `SUPABASE_PUBLISHABLE_KEY`, and configure your SupermailBox / SMTP email settings.
3. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).
4. Request a sign-in link, open the email in your inbox, and follow the link in the same browser that requested it.

Run `npm run typecheck`, `npm run build` and `npm run db:test` to check the foundation. Run `npm run db:types` to print generated types from the running database.

For a hosted environment set `APP_ORIGIN` to the deployed HTTPS origin and add its `/auth/callback` URL to the Supabase Auth redirect allowlist. Configure [SupermailBox or custom SMTP](docs/20-pilot-readiness.md#transactional-email) before inviting external users.

With the local stack running, apply new migrations with `npx supabase db push --local`. The dashboard links to the creator profile, listing manager and discovery feed.

Magic links are delivered through your configured email provider. Open the link in the browser that requested it. If a link was requested recently, check the existing message before retrying. The Auth service applies a resend cooldown.

`npm run db:start` copies the local Supabase configuration into the ignored `.local-supabase` directory. This keeps hosted image metadata separate and preserves the email templates the gateway needs after a reboot. Account data stays in the Docker volumes for the configured local project ID.

The hosted Compose stack defaults to invite-only sign-in. For the Supabase signup switch, mail template and invitation checks, see [Pilot readiness](docs/20-pilot-readiness.md#invite-only-configuration).

Use [http://localhost:3000](http://localhost:3000) for the app. Open magic links in the browser that requested them. The app retries through dashboard navigation when Auth is temporarily unavailable and requests a fresh link when the session is missing or expired. Run `npm run test:auth` for the restart, refresh and sign-out regression suite.
