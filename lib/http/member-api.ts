import type { getMember } from "@/lib/identity/member";
import { getAppOrigin } from "@/lib/supabase/config";

export function jsonResponse(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function memberDenied(status: Exclude<Awaited<ReturnType<typeof getMember>>["status"], "active">) {
  return jsonResponse({ error: status }, { unauthenticated: 401, forbidden: 403, unavailable: 503 }[status]);
}

export function fromAppOrigin(request: Request) {
  const origin = getAppOrigin()?.origin;
  return !!origin && request.headers.get("origin") === origin;
}
