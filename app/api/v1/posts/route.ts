import { discoveryFilters, readDiscovery } from "@/lib/campaigns/discovery";
import { jsonResponse, memberDenied } from "@/lib/http/member-api";
import { getMember } from "@/lib/identity/member";

export async function GET(request: Request) {
  const member = await getMember();
  if (member.status !== "active") return memberDenied(member.status);

  const params = new URL(request.url).searchParams;
  const filters = discoveryFilters({
    platform: params.get("platform") ?? undefined,
    niche: params.get("category") ?? params.get("niche") ?? undefined,
    language: params.get("language") ?? undefined,
    before: params.get("cursor") ?? undefined,
  });
  if (filters.invalid) return jsonResponse({ error: "invalid_filters" }, 422);

  const { error, posts, next } = await readDiscovery(member.client, member.account.id, filters);
  if (error) return jsonResponse({ error: "unavailable" }, 503);
  return jsonResponse({ posts, next_cursor: next });
}
