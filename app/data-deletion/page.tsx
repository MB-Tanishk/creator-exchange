import type { Metadata } from "next";
import Link from "next/link";
import { ui } from "@/app/ui";

export const metadata: Metadata = {
  title: "Data Deletion",
  description: "Instructions and callback confirmation status for deleting Creator Exchange data and social connections.",
};

export default async function DataDeletionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const contactEmail = process.env.PRIVACY_CONTACT_EMAIL?.trim();
  const validCode = typeof code === "string" && /^del_[a-f0-9]{20}$/.test(code) ? code : null;

  return (
    <article className="mx-auto max-w-3xl py-8 sm:py-12">
      <div className={ui.pageHeading}>
        <div>
          <h1 className={ui.pageTitle}>Data deletion instructions</h1>
          <p className={ui.pageSubtitle}>How to remove your listings, social app access, and account data.</p>
        </div>
        <Link className={ui.btnSecondary} href="/privacy">
          Privacy Policy
        </Link>
      </div>

      {validCode && (
        <div className="mb-5 rounded-2xl border border-success/25 bg-mint px-5 py-4 text-success" role="status">
          <p className="m-0 font-extrabold">Deletion request recorded</p>
          <p className="mt-1 mb-0 text-sm">
            Confirmation code: <code className="rounded bg-paper/80 px-1.5 py-0.5 font-mono font-bold text-ink">{validCode}</code>.
            Any linked Meta provider credentials for this request have been cleared or are inactive.
          </p>
        </div>
      )}

      <div className={`${ui.card} grid gap-6 text-[0.95rem] leading-relaxed text-ink`}>
        <section>
          <h2 className="mb-2 text-lg">1. Remove listings or hide your profile immediately</h2>
          <ol className="m-0 grid list-decimal gap-2 pl-5 text-muted">
            <li>
              Sign in to Creator Exchange and open <Link className={ui.textLink} href="/listings">My listings</Link> to
              permanently remove any published post or draft.
            </li>
            <li>
              Open <Link className={ui.textLink} href="/profile">Profile</Link> and uncheck{" "}
              <strong className="text-ink">Show my creator name to other members in discovery</strong> to hide your
              display name immediately.
            </li>
          </ol>
        </section>

        <section>
          <h2 className="mb-2 text-lg">2. Disconnect Facebook or Instagram app access</h2>
          <ol className="m-0 grid list-decimal gap-2 pl-5 text-muted">
            <li>Open your Facebook or Instagram account <strong className="text-ink">Settings and privacy</strong>.</li>
            <li>Go to <strong className="text-ink">Apps and Websites</strong> (or <strong className="text-ink">Website permissions</strong>).</li>
            <li>Select <strong className="text-ink">Creator Exchange</strong> and choose <strong className="text-ink">Remove</strong>.</li>
            <li>
              Meta notifies our automated data-deletion callback endpoint, revokes app authorization, and provides a
              confirmation link back to this page.
            </li>
          </ol>
        </section>

        <section>
          <h2 className="mb-2 text-lg">3. Request full account deletion</h2>
          <p className="m-0 text-muted">
            To request permanent removal of your email account and profile records (subject to immutable internal ledger
            and moderation audit integrity where required):
            {contactEmail ? (
              <>
                {" "}send your request from your registered email address to{" "}
                <a className={ui.textLink} href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </>
            ) : (
              " contact the pilot operator via the support email configured for this deployment before public beta."
            )}
          </p>
        </section>
      </div>
    </article>
  );
}
