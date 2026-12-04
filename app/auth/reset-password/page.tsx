import type { Metadata } from "next";
import Link from "next/link";
import { StatusMessage } from "@/app/fields";
import { PasswordInput } from "@/app/password-input";
import { updatePassword } from "@/app/sign-in/actions";
import { SubmitButton } from "@/app/submit-button";
import { ui } from "@/app/ui";
import { createSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Set new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const client = await createSupabaseClient();
  const auth = client ? await client.auth.getUser() : null;
  const hasSession = Boolean(auth && !auth.error && auth.data.user);

  return (
    <section className="mx-auto my-8 max-w-lg rounded-[26px] border border-line bg-paper p-6 sm:my-16 sm:p-9">
      <h1 className="mb-2 text-[1.9rem] sm:text-[2.2rem]">Set a new password</h1>
      <p className="mb-5 text-sm text-muted">
        Choose a strong password (at least 8 characters) for your Like It Out account.
      </p>

      <StatusMessage
        status={status}
        messages={{
          "weak-password": "Password must be at least 8 characters long.",
          "password-mismatch": "Passwords did not match. Enter the same password twice.",
          unavailable: "Password update is temporarily unavailable. Try again in a moment.",
          expired: "This reset session expired. Request a new password reset link.",
          failed: "Could not update your password. Request a new reset link and try again.",
        }}
      />

      {!hasSession ? (
        <div className="grid gap-4 rounded-2xl border border-line bg-page p-5 text-sm">
          <p className="m-0 text-muted">
            Your reset link is missing or expired. Request a new password reset email from this browser.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className={ui.btnPrimary} href="/forgot-password">
              Request new reset link
            </Link>
            <Link className={ui.btnSecondary} href="/sign-in">
              Back to sign in
            </Link>
          </div>
        </div>
      ) : (
        <form action={updatePassword} className="grid gap-4">
          <input type="hidden" name="return_to" value="/auth/reset-password" />

          <label className={ui.fieldLabel} htmlFor="reset-password">
            New password
            <PasswordInput
              id="reset-password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
          </label>

          <label className={ui.fieldLabel} htmlFor="reset-confirm-password">
            Confirm new password
            <PasswordInput
              id="reset-confirm-password"
              name="confirm_password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
            />
          </label>

          <SubmitButton busy="Updating password…">Update password</SubmitButton>
        </form>
      )}
    </section>
  );
}
