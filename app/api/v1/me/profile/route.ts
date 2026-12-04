import { fromAppOrigin, jsonResponse, memberDenied } from "@/lib/http/member-api";
import { getMember } from "@/lib/identity/member";
import { normalizePhoneNumber, profileValues, saveCreatorProfile } from "@/lib/identity/profile";

export async function PATCH(request: Request) {
  if (!fromAppOrigin(request)) return jsonResponse({ error: "invalid_origin" }, 403);
  if (request.headers.get("content-type")?.split(";", 1)[0].trim() !== "application/json") {
    return jsonResponse({ error: "unsupported_media_type" }, 415);
  }
  const member = await getMember();
  if (member.status !== "active") return memberDenied(member.status);

  const input: unknown = await request.json().catch(() => null);
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return jsonResponse({ error: "invalid_profile" }, 422);
  }
  const payload = input as Record<string, unknown>;
  const values = profileValues(payload);
  if (!values) return jsonResponse({ error: "invalid_profile" }, 422);

  const hasPhone = Object.hasOwn(payload, "phone_number");
  const phoneNumber = hasPhone ? normalizePhoneNumber(payload.phone_number) : undefined;
  if (hasPhone && !phoneNumber) {
    return jsonResponse({ error: "invalid_phone" }, 422);
  }

  const { data, error } = await saveCreatorProfile(member.client, member.account.id, values);
  if (error || !data) return jsonResponse({ error: "unavailable" }, 503);

  if (phoneNumber) {
    await member.client.auth.updateUser({
      data: {
        display_name: values.display_name,
        phone_number: phoneNumber,
        niche: values.niche,
        language: values.language,
        is_public: values.is_public,
      },
    });
    return jsonResponse({ ...data, phone_number: phoneNumber });
  }

  return jsonResponse(data);
}
