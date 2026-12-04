"use server";

import { redirect } from "next/navigation";
import { isAuthTemporarilyUnavailable } from "@/lib/identity/session-errors";
import { isInviteToken } from "@/lib/identity/auth-mode";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function acceptInvitation(form: FormData) {
  const tokenHash = form.get("token_hash");
  if (!isInviteToken(tokenHash)) redirect("/auth/invite?status=invalid");

  const client = await createSupabaseClient();
  if (!client) redirect("/auth/invite?status=unavailable");

  const { data, error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: "invite" });
  if (error && isAuthTemporarilyUnavailable(error)) redirect("/auth/invite?status=unavailable");
  if (error || !data.session || !data.user?.email_confirmed_at) redirect("/auth/invite?status=expired");
  redirect("/dashboard");
}
