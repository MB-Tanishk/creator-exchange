import { readBalance } from "@/lib/credits/wallet";
import { getMember } from "@/lib/identity/member";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const member = await getMember();
  if (member.status !== "active") {
    const status = { forbidden: 403, unauthenticated: 401, unavailable: 503 }[member.status];
    return Response.json({ error: member.status }, { status, headers });
  }

  const balance = await readBalance(member.client, member.account.id);
  if (balance.error) return Response.json({ error: "unavailable" }, { status: 503, headers });
  return Response.json(balance.data, { headers });
}
