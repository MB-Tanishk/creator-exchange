import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isInviteOnly } from "@/lib/identity/auth-mode";
import { getMember } from "@/lib/identity/member";
import { getAppOrigin, getSupabaseConfig } from "@/lib/supabase/config";
import { AuthExperience } from "../sign-in/auth-experience";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Like It Out creator profile with password, claim 100 welcome coins, and join the community.",
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const member = await getMember();
  if (member.status === "active" || member.status === "forbidden") redirect("/dashboard");

  const config = getSupabaseConfig();
  const ready = !!(config && getAppOrigin());

  return (
    <AuthExperience
      initialMode="signup"
      originPath="/sign-up"
      status={status}
      inviteOnly={isInviteOnly()}
      ready={ready}
      unavailable={member.status === "unavailable"}
    />
  );
}
