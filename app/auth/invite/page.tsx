import type { Metadata } from "next";
import Link from "next/link";
import { StatusMessage } from "@/app/fields";
import { ui } from "@/app/ui";
import { InviteForm } from "./invite-form";

export const metadata: Metadata = {
  title: "Accept invitation",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function InvitePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  return (
    <section className="mx-auto my-8 max-w-lg rounded-2xl border border-line bg-paper p-5 sm:my-16 sm:p-9">
      <h1 className="mb-3 text-[1.9rem] sm:text-[2.2rem]">Accept your invitation</h1>
      {status ? (
        <StatusMessage
          status={status}
          messages={{
            invalid: "This invitation link is incomplete. Open the link from your email.",
            unavailable: "Invitations are temporarily unavailable. Reopen your email link and try again later.",
            expired: "This invitation is expired or already accepted. If you have joined, you can sign in.",
          }}
        />
      ) : (
        <>
          <p className="mb-4 text-muted">Confirm your invitation to join Creator Exchange.</p>
          <InviteForm />
          <noscript><p className="mt-3 text-sm text-muted">Enable JavaScript to accept your invitation.</p></noscript>
        </>
      )}
      <nav className={ui.navBack}>
        <Link className={ui.textLink} href="/sign-in">Go to sign-in</Link>
      </nav>
    </section>
  );
}
