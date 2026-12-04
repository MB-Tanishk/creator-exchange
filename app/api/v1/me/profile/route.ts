import { fromAppOrigin, jsonResponse, memberDenied } from "@/lib/http/member-api";
import { getMember } from "@/lib/identity/member";
import { profileValues, saveCreatorProfile } from "@/lib/identity/profile";

export async function PATCH(request: Request) {
  if (!fromAppOrigin(request)) return jsonResponse({ error: "invalid_origin" }, 403);
  if (request.headers.get("content-type")?.split(";", 1)[0].trim() !== "application/json") {
    return jsonResponse({ error: "unsupported_media_type" }, 415);
  }
  const member = await getMember();
  if (member.status !== "active") return memberDenied(member.status);

  const input: unknown = await request.json().catch(() => null);
  const values = input && typeof input === "object" && !Array.isArray(input) ? profileValues(input as Record<string, unknown>) : null;
  if (!values) return jsonResponse({ error: "invalid_profile" }, 422);

  const { data, error } = await saveCreatorProfile(member.client, member.account.id, values);
  if (error || !data) return jsonResponse({ error: "unavailable" }, 503);
  return jsonResponse(data);
}
