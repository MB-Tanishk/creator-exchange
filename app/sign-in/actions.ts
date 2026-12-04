"use server";

import { redirect } from "next/navigation";
import { getAppOrigin } from "@/lib/supabase/config";
import { sessionFailure } from "@/lib/identity/session-errors";
import { isInviteOnly } from "@/lib/identity/auth-mode";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function signIn(form: FormData) {
  const email = String(form.get("email") ?? "").trim();
  if (!email || email.length > 254) redirect("/sign-in?status=invalid");

  // Preserve the PKCE verifier for the last email when a resend fails.
  const cookieWrites: Array<() => void> = [];
  const client = await createSupabaseClient(cookieWrites);
  const origin = getAppOrigin();
  if (!client || !origin) redirect("/sign-in?status=unavailable");

  const inviteOnly = isInviteOnly();
  const { error } = await client.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: new URL("/auth/callback", origin).href,
      shouldCreateUser: !inviteOnly,
    },
  });

  if (!error) {
    for (const write of cookieWrites) write();
    redirect("/sign-in?status=sent");
  }
  if (error.status === 429 || error.code === "over_email_send_rate_limit") {
    redirect("/sign-in?status=throttled");
  }
  if (error.code === "email_address_invalid" || error.code === "validation_failed") {
    redirect("/sign-in?status=invalid");
  }
  if (inviteOnly && ["otp_disabled", "signup_disabled", "user_not_found"].includes(error.code ?? "")) {
    redirect("/sign-in?status=sent");
  }
  redirect("/sign-in?status=failed");
}

export async function signOut() {
  const client = await createSupabaseClient();
  if (!client) redirect("/dashboard?auth=signout-unavailable");

  const { error } = await client.auth.signOut({ scope: "local" });
  if (error && sessionFailure(error) !== "unauthenticated") redirect("/dashboard?auth=signout-unavailable");
  redirect("/sign-in?status=signed-out");
}
