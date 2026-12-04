import { getMember } from "@/lib/identity/member";

export async function GET() {
  const member = await getMember();
  const headers = { "Cache-Control": "private, no-store" };

  if (member.status === "active") {
    return Response.json(member.account, { headers });
  }

  const status = { forbidden: 403, unauthenticated: 401, unavailable: 503 }[member.status];
  return Response.json({ error: member.status }, { status, headers });
}
