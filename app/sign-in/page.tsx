import { isInviteOnly, isLocalMailpit } from "@/lib/identity/auth-mode";
import { redirect } from "next/navigation";
import { getMember } from "@/lib/identity/member";
import { getAppOrigin, getSupabaseConfig } from "@/lib/supabase/config";
import { ui } from "../ui";
import { SignInButton } from "./sign-in-button";
import { signIn } from "./actions";

const messages: Record<string, string> = {
  sent: "Check your inbox and open the sign-in link in this browser.",
  invalid: "Enter a valid email address.",
  throttled: "Too many sign-in links were requested. Check your inbox for the last link or wait before requesting another.",
  failed: "The link could not be sent. Wait a moment and try again.",
  expired: "This link could not be used. Request a new one from this browser.",
  unavailable: "Email sign-in is temporarily unavailable. If you already have a link, reopen it in this browser when the service is back.",
  "session-required": "Sign in to continue.",
  "signed-out": "You signed out of this browser.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const member = await getMember();
  if (member.status === "active" || member.status === "forbidden") redirect("/dashboard");
  const inviteOnly = isInviteOnly();
  const unavailable = member.status === "unavailable";
  const message = unavailable
    ? messages.unavailable
    : status === "sent" && inviteOnly
      ? "If your account is ready, a sign-in link will arrive. For your first visit, use the invitation email."
      : status && Object.hasOwn(messages, status)
        ? messages[status]
        : null;
  const config = getSupabaseConfig();
  const ready = config && getAppOrigin();
  const mailpit = isLocalMailpit(config?.url);

  return (
    <section className="mx-auto my-8 max-w-lg rounded-2xl border border-line bg-paper p-5 sm:my-16 sm:p-9">
      <h1 className="mb-3 text-[1.9rem] sm:text-[2.2rem]">Sign in</h1>
      {inviteOnly && !message && <p className="mb-4 text-muted">The pilot is invite-only. Use the email address that was invited.</p>}
      {message && (
        <p className="mb-4 rounded-xl bg-sky px-4 py-3 text-[0.92rem] font-semibold text-ink" role="status">
          {message}
        </p>
      )}
      {mailpit && (status === "sent" || status === "throttled") && (
        <p className="mb-4">
          <a className={ui.textLink} href="http://127.0.0.1:54324/">Open the local email inbox</a>
        </p>
      )}
      {ready && !unavailable ? (
        <form className="mt-4 grid gap-3.5" action={signIn}>
          <label className={ui.fieldLabel} htmlFor="email">
            Email address
            <input className={ui.input} id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
          </label>
          <SignInButton />
        </form>
      ) : (
        !message && <p className="text-muted">Email sign-in is unavailable.</p>
      )}
    </section>
  );
}
