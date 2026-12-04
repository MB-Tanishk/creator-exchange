import { NextResponse } from "next/server";
import { profileValues, saveCreatorProfile } from "@/lib/identity/profile";
import { isAuthTemporarilyUnavailable } from "@/lib/identity/session-errors";
import { getAppOrigin } from "@/lib/supabase/config";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
  const origin = getAppOrigin();
  if (!origin) return new Response("Email sign-in is unavailable.", { status: 503, headers });

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requestedNext = url.searchParams.get("next");
  const nextPath = requestedNext === "/auth/reset-password" ? "/auth/reset-password" : "/dashboard";

  if (!code) return NextResponse.redirect(new URL("/sign-in?status=expired", origin), { headers });

  const cookieWrites: Array<() => void> = [];
  const client = await createSupabaseClient(cookieWrites);
  if (!client) return NextResponse.redirect(new URL("/sign-in?status=unavailable", origin), { headers });

  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (!error) {
    const user = data.user;
    const metadata = user?.user_metadata as Record<string, unknown> | undefined;
    const values = metadata ? profileValues(metadata) : null;
    if (user && values) {
      const existing = await client.from("creator_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
      if (!existing.data && !existing.error) {
        await saveCreatorProfile(client, user.id, values);
      }
    }
    for (const write of cookieWrites) write();
    return NextResponse.redirect(new URL(nextPath, origin), { headers });
  }

  const status = isAuthTemporarilyUnavailable(error) ? "unavailable" : "expired";
  return NextResponse.redirect(new URL(`/sign-in?status=${status}`, origin), { headers });
}
