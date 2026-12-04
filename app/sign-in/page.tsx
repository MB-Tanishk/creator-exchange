import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isInviteOnly } from "@/lib/identity/auth-mode";
import { getMember } from "@/lib/identity/member";
import { getAppOrigin, getSupabaseConfig } from "@/lib/supabase/config";
import { AuthExperience } from "./auth-experience";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create your Like It Out creator account with email & password or a magic link.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; mode?: string; method?: string }>;
}) {
  const { status, mode, method } = await searchParams;
  const member = await getMember();
  if (member.status === "active" || member.status === "forbidden") redirect("/dashboard");

  const config = getSupabaseConfig();
  const ready = !!(config && getAppOrigin());
  const initialMode = mode === "signup" ? "signup" : mode === "forgot" ? "forgot" : "signin";
  const initialMethod = method === "magiclink" ? "magiclink" : "password";

  return (
    <AuthExperience
      initialMode={initialMode}
      initialMethod={initialMethod}
      originPath="/sign-in"
      status={status}
      inviteOnly={isInviteOnly()}
      ready={ready}
      unavailable={member.status === "unavailable"}
    />
  );
}
