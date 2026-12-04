import type { Metadata } from "next";
import Link from "next/link";
import { ui } from "@/app/ui";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Like It Out handles account, profile, listing, wallet, and optional social connection data.",
};

export default function PrivacyPolicyPage() {
  const contactEmail = process.env.PRIVACY_CONTACT_EMAIL?.trim();

  return (
    <article className="mx-auto max-w-3xl py-8 sm:py-12">
      <div className={ui.pageHeading}>
        <div>
          <h1 className={ui.pageTitle}>Privacy Policy</h1>
          <p className={ui.pageSubtitle}>Last updated: 4 December 2026</p>
        </div>
        <Link className={ui.btnSecondary} href="/data-deletion">
          Data deletion instructions
        </Link>
      </div>

      <div className={`${ui.card} grid gap-6 text-[0.95rem] leading-relaxed text-ink`}>
        <section>
          <h2 className="mb-2 text-lg">1. What Like It Out collects</h2>
          <ul className="m-0 grid list-disc gap-2 pl-5 text-muted">
            <li>
              <strong className="text-ink">Account and sign-in data:</strong> Your verified email address, optional private
              mobile number, and internal account identifier used to issue email magic links, support your account, and
              keep your session active.
            </li>
            <li>
              <strong className="text-ink">Creator profile (optional public visibility):</strong> Display name, niche,
              and language preference. Profiles are private by default; your display name appears in discovery only if
              you enable public visibility in Profile settings.
            </li>
            <li>
              <strong className="text-ink">Submitted post listings and safety reports:</strong> Public URLs you submit
              from supported platforms (Instagram, Facebook, YouTube), titles, niche/language tags, listing status, and
              any abuse reports or moderation notes.
            </li>
            <li>
              <strong className="text-ink">Internal coin ledger:</strong> Your internal point balance and immutable
              credit/debit entries (such as the one-time 100-coin welcome grant and 25-coin listing publish fee).
              Like It Out does not process cash payments, subscriptions, or bank/card details.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg">2. What we never collect</h2>
          <p className="m-0 text-muted">
            We never ask for your social media passwords, browser cookies, or private messages, and we never automate
            likes, shares, comments, or other actions on your social accounts.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg">3. Optional Meta (Instagram / Facebook) account linking</h2>
          <p className="m-0 text-muted">
            Public-link discovery works without connecting any social media account. When optional Meta account
            connection features are enabled, we request only the approved basic identity scopes needed for the feature,
            bind the connection to your signed-in account, store credentials server-side only, and revoke local
            credentials immediately upon disconnect, deauthorization, or deletion.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg">4. How we use and protect data</h2>
          <p className="m-0 text-muted">
            Data is used solely to operate authentication, discovery filtering, listing moderation, and internal coin
            accounting. Personal contact information is kept private from other members, secrets and tokens are redacted
            from logs, and access is enforced on the server with row-level security. We do not sell personal data.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg">5. Your controls, deletion, and contact</h2>
          <p className="m-0 text-muted">
            You can hide your creator name in{" "}
            <Link className={ui.textLink} href="/profile">Profile</Link>, pause or remove listings in{" "}
            <Link className={ui.textLink} href="/listings">Listings</Link>, or follow our{" "}
            <Link className={ui.textLink} href="/data-deletion">Data Deletion instructions</Link> to disconnect external
            apps or request account deletion.
            {contactEmail ? (
              <>
                {" "}For privacy inquiries, contact{" "}
                <a className={ui.textLink} href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </>
            ) : (
              " Before public beta launch, an operational privacy contact address will be published here."
            )}
          </p>
        </section>
      </div>
    </article>
  );
}
