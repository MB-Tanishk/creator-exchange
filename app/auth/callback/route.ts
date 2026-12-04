import { NextResponse } from "next/server";
import { isAuthTemporarilyUnavailable } from "@/lib/identity/session-errors";
import { getAppOrigin } from "@/lib/supabase/config";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
  const origin = getAppOrigin();
  if (!origin) return new Response("Email sign-in is unavailable.", { status: 503, headers });

  const code = new URL(request.url).searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/sign-in?status=expired", origin), { headers });

  const cookieWrites: Array<() => void> = [];
  const client = await createSupabaseClient(cookieWrites);
  if (!client) return NextResponse.redirect(new URL("/sign-in?status=unavailable", origin), { headers });

  const { error } = await client.auth.exchangeCodeForSession(code);
  if (!error) {
    for (const write of cookieWrites) write();
    return NextResponse.redirect(new URL("/dashboard", origin), { headers });
  }

  const status = isAuthTemporarilyUnavailable(error) ? "unavailable" : "expired";
  return NextResponse.redirect(new URL(`/sign-in?status=${status}`, origin), { headers });
}
